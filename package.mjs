import { fetchCampaign } from "./showbox.mjs";

const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let i = 0; i < 8; i++) value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
  return value;
});

function crc32(bytes) {
  let value = 0xffffffff;
  for (const byte of bytes) value = (value >>> 8) ^ crcTable[(value ^ byte) & 255];
  return (value ^ 0xffffffff) >>> 0;
}

function header(size, signature) {
  const buffer = new ArrayBuffer(size);
  const view = new DataView(buffer);
  view.setUint32(0, signature, true);
  return { buffer, short: (offset, value) => view.setUint16(offset, value, true),
    long: (offset, value) => view.setUint32(offset, value, true) };
}

// Use stored DEFLATE blocks for campaign downloads. This is ZIP method 8
// without changing or recompressing the original media payload.
function deflateBlocks(bytes) {
  const maximum = 65_535;
  const blocks = Math.max(1, Math.ceil(bytes.length / maximum));
  const packed = new Uint8Array(bytes.length + blocks * 5);
  const view = new DataView(packed.buffer);
  for (let block = 0, offset = 0; block < blocks; block++) {
    const raw = bytes.subarray(block * maximum, (block + 1) * maximum);
    packed[offset] = block + 1 === blocks ? 1 : 0;
    view.setUint16(offset + 1, raw.length, true);
    view.setUint16(offset + 3, 0xffff ^ raw.length, true);
    packed.set(raw, offset + 5);
    offset += raw.length + 5;
  }
  return packed;
}

export function makeZip(files, { deflate = false } = {}) {
  const encoder = new TextEncoder();
  const records = [];
  const directory = [];
  let offset = 0;
  let directorySize = 0;
  for (const [path, content] of files) {
    const name = encoder.encode(path);
    const bytes = new Uint8Array(content);
    const packed = deflate ? deflateBlocks(bytes) : bytes;
    const checksum = crc32(bytes);
    const local = header(30, 0x04034b50);
    local.short(4, 20);
    local.short(6, 0x800);
    local.short(8, deflate ? 8 : 0);
    local.short(12, 0x21);
    local.long(14, checksum);
    local.long(18, packed.length);
    local.long(22, bytes.length);
    local.short(26, name.length);
    records.push(local.buffer, name, packed);

    const central = header(46, 0x02014b50);
    central.short(4, 20);
    central.short(6, 20);
    central.short(8, 0x800);
    central.short(10, deflate ? 8 : 0);
    central.short(14, 0x21);
    central.long(16, checksum);
    central.long(20, packed.length);
    central.long(24, bytes.length);
    central.short(28, name.length);
    central.long(42, offset);
    directory.push(central.buffer, name);
    offset += 30 + name.length + packed.length;
    directorySize += 46 + name.length;
  }
  const end = header(22, 0x06054b50);
  end.short(8, files.length);
  end.short(10, files.length);
  end.long(12, directorySize);
  end.long(16, offset);
  return new Blob([...records, ...directory, end.buffer], { type: "application/zip" });
}

export async function activePackage(options) {
  let projectBytes;
  const campaign = await fetchCampaign({
    ...options,
    fetcher: async (target, init) => {
      const response = await fetch(target, init);
      if (response.ok && target.pathname.endsWith("/projekt.json")) {
        const reader = response.clone().body.getReader();
        const bytes = new Uint8Array(65_536);
        let length = 0;
        try {
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            if (length + value.length > bytes.length) {
              reader.cancel().catch(() => {});
              throw new Error("Showbox project is too large");
            }
            bytes.set(value, length);
            length += value.length;
          }
          projectBytes = bytes.buffer.slice(0, length);
        } finally {
          reader.releaseLock();
        }
      }
      return response;
    },
  });
  if (!campaign || !projectBytes) throw new Error("Showbox project is unavailable");
  return { ...campaign, projectBytes };
}

export async function downloadPackage(options) {
  const campaign = await activePackage(options);
  const blob = makeZip([["projekt.json", campaign.projectBytes], ...Object.entries(campaign.files)], { deflate: true });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${campaign.pointer.kampagne}-${campaign.pointer.version}.zip`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 15_000);
}

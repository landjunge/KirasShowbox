# KirasShowbox

[Deutsch](README.md) · **English**

**Preview content on the web and embed it on another page.**

Showbox is a small web player for content from the KiraBridge Family. Open a prepared package in a browser, share it, or embed it on your own site. If you host the player yourself, you can update the content behind an embed without changing the link.

You can try the web player and the local example on their own. Integration into more of the Family's interfaces is still in development.

## Try it

- Open the [Showbox market](https://showbox.netzwerkpunkt.de/) to preview and download campaign packages.
- To try it locally, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root. Open the [local example](http://127.0.0.1:8000/embed.html?slot=kirabridge-links&source=example), [ZIP preview](http://127.0.0.1:8000/preview.html?source=zip), or [size preview and HTML export](http://127.0.0.1:8000/target.html).
- For package layout, deployment, embedding and rollback, see the [German README](README.md) and [operating guide](docs/SHOWBOX-BETRIEBSBERICHT.md).

[KiraBridge Family overview](https://github.com/landjunge/KiraBridge#the-kirabridge-family) · [See open tasks and report issues](https://github.com/landjunge/KirasShowbox/issues)

**Good first issues:** [Check the first web preview](https://github.com/landjunge/KirasShowbox/issues/1) · [Check the local example](https://github.com/landjunge/KirasShowbox/issues/2).

## License

[Netzwerkpunkt Personal Use License 1.0](LICENSE).

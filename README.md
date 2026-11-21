# Feed the Marmots

OpenWrt package feed for the Marmot system. Contains the required CESNET network monitoring tools.

## Usage

Add the feed to `feeds.conf` (or `feeds.conf.default`) of your OpenWrt buildroot or SDK:

```
src-git marmot https://github.com/CESNET/feed-the-marmots.git
```

Then update and install it:

```sh
./scripts/feeds update marmot
./scripts/feeds install -a -p marmot
```

## Packages

| Package | Description |
|---|---|
| `ipfixprobe` | IPFIX flow exporter: raw input, IPFIX and text output, flow cache, process plugins |
| `ipfixprobe-plugin-quic` | QUIC process plugin (requires OpenSSL) |
| `ipfixprobe-output-unirec` | UniRec output plugin over a NEMEA libtrap interface |
| `ipfixprobe-input-pcap` | PCAP input plugin |
| `luci-app-ipfixprobe` | LuCI configuration of ipfixprobe profiles |
| `marmotd` | Marmot network monitoring daemon, built from the marmot repository |
| `luci-app-marmot` | LuCI overview and setup of marmotd |
| `libtrap` | NEMEA communication library (built without TLS) |
| `libtrap-openssl` | Drop-in replacement for `libtrap` with the TLS interface (requires OpenSSL) |
| `libunirec` | NEMEA UniRec library |
| `libunirecxx` | NEMEA UniRec C++ library |
| `libnemea-common` | NEMEA common data structures library |
| `nemea-trap-stats` | `trap_stats` tool for libtrap interface statistics |
| `nemea-framework` | Meta package installing all NEMEA framework packages |

ipfixprobe is configured in `/etc/config/ipfixprobe`. Each profile exports flows either to an IPFIX collector
(`option output 'ipfix'`) or as UniRec records to a libtrap interface (`option output 'unirec'`,
e.g. `option unirec_ifc 'u:marmot-flows'`).

## Development

To ensure consistency of the repository, there are `pre-commit` hooks in place.
The same rules are verified also in the CI pipeline.
To use them, ensure you have Python installed and run:

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.dev.txt
pre-commit install
```

## License

The packaging scripts, configuration and documentation of the feed are distributed under the
BSD 3-Clause License, see [LICENSE](LICENSE), unless stated otherwise. The packaged software
and the patches for it keep the licenses of their projects, which the `PKG_LICENSE` of each
package names.

`luci-app-marmot` includes [uPlot](https://github.com/leeoniya/uPlot) for its charts, which
is distributed under the MIT License. Its license is installed with it, in
`/www/luci-static/resources/marmot/uplot/LICENSE`.

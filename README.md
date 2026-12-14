# Feed the Marmots

Feed the Marmots is an OpenWrt package feed for [Marmot](https://github.com/CESNET/marmot), a network monitoring system for homes, small businesses and schools.

The feed also packages [ipfixprobe](https://github.com/CESNET/ipfixprobe) and the [NEMEA Framework](https://github.com/CESNET/Nemea-Framework), which Marmot uses for flow monitoring. Both can be used independently of Marmot. For example, ipfixprobe can export flows from your router to an existing IPFIX collector.

Marmot targets OpenWrt 25.12. See the [hardware requirements and installation instructions](https://github.com/CESNET/marmot#requirements) before installing it on your router.

Prebuilt APKs for selected targets are available as artifacts from the [GitHub Actions build workflow](https://github.com/CESNET/feed-the-marmots/actions/workflows/build.yml). Choose the archive matching your OpenWrt release and target.

## Building the packages

Use the OpenWrt SDK matching your router's release and target, or the OpenWrt buildroot if you are building your own firmware. Add the following line to `feeds.conf` or `feeds.conf.default` in the SDK or buildroot directory.

```text
src-git marmot https://github.com/CESNET/feed-the-marmots.git
```

Run the following commands in the SDK or buildroot directory.

```sh
./scripts/feeds update -a
./scripts/feeds install -a -p marmot
make menuconfig
```

| Packages | Menu location |
| --- | --- |
| [Marmot](#marmot) | Network → Marmot |
| [ipfixprobe](#ipfixprobe) | Network → ipfixprobe |
| [NEMEA Framework](#nemea-framework) | Network → NEMEA |
| LuCI applications | LuCI → Applications |

For the recommended Marmot installation, select `marmotd`, `luci-app-marmot` and `marmot-mod-flows`. The build system selects the required ipfixprobe and NEMEA packages automatically.

Choose `M` to build separate APKs or `*` to include packages in a firmware image when using the buildroot. Save the configuration and run the build.

```sh
make -j"$(nproc)"
```

The resulting APKs are under `bin/packages/`.

## Packages

### Marmot

Marmot tracks devices, measures their traffic and monitors network health. The optional flow monitoring plugin identifies the peers and services responsible for that traffic. Marmot manages its own ipfixprobe profile, so there is no need to configure ipfixprobe separately or install `luci-app-ipfixprobe`.

| Package | Provides |
| --- | --- |
| `marmotd` | Device inventory, traffic and health monitoring, alerts and webhooks |
| `luci-app-marmot` | Web interface under **Services → Marmot** |
| `marmot-mod-flows` | [Flow analysis](https://github.com/CESNET/marmot/blob/main/docs/flows.md) using ipfixprobe |
| `marmot-mod-snmp` | [Managed switch monitoring](https://github.com/CESNET/marmot/blob/main/docs/snmp.md) over SNMPv2c |
| `marmot-mod-email` | [E-mail notifications](https://github.com/CESNET/marmot/blob/main/docs/notifications.md#email) over SMTP |

### ipfixprobe

ipfixprobe captures packets on one or more interfaces and groups them into flows. Each profile specifies which interfaces to monitor, which details to extract from packets and where to send the flow records.

| Package | Provides |
| --- | --- |
| `ipfixprobe` | Flow exporter with raw packet capture, flow cache, processing plugins and IPFIX and text outputs |
| `ipfixprobe-plugin-quic` | QUIC processing plugin using OpenSSL |
| `ipfixprobe-output-unirec` | UniRec output over a libtrap interface |
| `ipfixprobe-input-pcap` | Live packet capture and reading PCAP files using libpcap |
| `luci-app-ipfixprobe` | Profile configuration under **Services → IPFIX probe** |

For standalone use, configure profiles in LuCI or edit `/etc/config/ipfixprobe`. The [supplied configuration](ipfixprobe/files/config/ipfixprobe) includes a disabled `lan` profile for `br-lan`. To export flows to your IPFIX collector, set `ipfix_host` and `ipfix_port` and enable the profile.

The OpenWrt service supports two output formats.

- **IPFIX:** Use `option output 'ipfix'` to send flows to a collector over TCP or UDP.
- **UniRec:** Use `option output 'unirec'` to pass records to a NEMEA application through the libtrap interface specified by `unirec_ifc`.

### NEMEA Framework

NEMEA applications use libtrap to exchange data and UniRec to describe the structure of the records. Marmot, for example, receives UniRec flow records from ipfixprobe over a local Unix socket.

| Package | Provides |
| --- | --- |
| `libtrap` | Communication library without TLS support |
| `libtrap-openssl` | Drop-in replacement for `libtrap` with TLS support through OpenSSL |
| `libunirec` | C library for reading and writing UniRec records |
| `libunirecxx` | C++ interface to UniRec |
| `libnemea-common` | Common data structures for NEMEA applications |
| `nemea-trap-stats` | `trap_stats` tool for inspecting libtrap interface statistics |
| `nemea-framework` | Metapackage that installs the NEMEA libraries and `trap_stats` |

## Development

The daemon, its plugins and the Marmot LuCI application are developed in the [Marmot repository](https://github.com/CESNET/marmot). This feed maintains the [LuCI application for ipfixprobe](luci-app-ipfixprobe/), the [ipfixprobe service](ipfixprobe/files/init.d/ipfixprobe) and OpenWrt patches for [ipfixprobe](ipfixprobe/patches/) and the [NEMEA Framework](nemea-framework/patches/).

To run the same checks locally as in [CI](.github/workflows/pre_commit.yml), install the pre-commit hooks from the root of the feed repository.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.dev.txt
pre-commit install
```

## License

Unless stated otherwise, the feed's packaging scripts, configuration and documentation are distributed under the [BSD 3-Clause License](LICENSE). The packaged software and patches retain their upstream licenses, listed in the `PKG_LICENSE` field of each package Makefile.

`luci-app-marmot` uses [uPlot](https://github.com/leeoniya/uPlot) for its charts. Its MIT license is installed at `/www/luci-static/resources/marmot/uplot/LICENSE`.

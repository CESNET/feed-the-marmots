include $(TOPDIR)/rules.mk

PKG_NAME:=ipfixprobe
PKG_VERSION:=5.8.0
PKG_RELEASE:=1

PKG_SOURCE_PROTO:=git
PKG_SOURCE_URL:=https://github.com/CESNET/ipfixprobe.git
PKG_SOURCE_VERSION:=ee200bcef5ae23648089bbf6c2fad90c3ae6a5b3
PKG_MIRROR_HASH:=b4b1161cf38c859e23e4e4dd17dfe306614cc643e27a82d93143f89994a62554

PKG_MAINTAINER:=Tomas Cejka <cejkat@cesnet.cz>
PKG_LICENSE:=BSD-3-Clause
PKG_LICENSE_FILES:=LICENSE

PKG_BUILD_DEPENDS:=libpcap openssl
PKG_BUILD_PARALLEL:=1
PKG_INSTALL:=1

PKG_CONFIG_DEPENDS:= \
	CONFIG_PACKAGE_ipfixprobe-output-unirec \
	CONFIG_IPFIXPROBE_FLOW_CACHE_SIZE \
	CONFIG_IPFIXPROBE_FLOW_CACHELINE_SIZE

# The values are empty while ipfixprobe is not selected (its menu is hidden), but a package that
# depends on it is still built first. Keep the defaults in sync with Config.in.
IPFIXPROBE_FLOW_CACHE_SIZE:=$(or $(CONFIG_IPFIXPROBE_FLOW_CACHE_SIZE),10)
IPFIXPROBE_FLOW_CACHELINE_SIZE:=$(or $(CONFIG_IPFIXPROBE_FLOW_CACHELINE_SIZE),2)

TELEMETRY_VERSION:=1.3.1
TELEMETRY_SOURCE_VERSION:=603a1fdfd67674e01f8386166a78eb2548818461

include $(INCLUDE_DIR)/package.mk
include $(INCLUDE_DIR)/cmake.mk

define Download/telemetry
  PROTO:=git
  URL:=https://github.com/CESNET/telemetry.git
  SOURCE_VERSION:=$(TELEMETRY_SOURCE_VERSION)
  SUBDIR:=telemetry-$(TELEMETRY_VERSION)
  FILE:=telemetry-$(TELEMETRY_VERSION).tar.zst
  MIRROR_HASH:=3d6c7c4ba25c216f05379be8f4b3993bb8f919da0dd9f7c9c41541412fdd22d3
endef
$(eval $(call Download,telemetry))

define Package/ipfixprobe/Default
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=ipfixprobe
  URL:=https://github.com/CESNET/ipfixprobe
endef

define Package/ipfixprobe
  $(call Package/ipfixprobe/Default)
  DEPENDS:=+libstdcpp +libatomic +libunwind +liblz4 +libfuse3 +libubus +libubox +PACKAGE_ipfixprobe-output-unirec:libunirec
  TITLE:=IPFIX flow exporter
endef

define Package/ipfixprobe/description
  The ipfixprobe tool is a flow exporter that creates bi-directional IP
  flows (biflows) from packets captured on a network interface and
  exports them to an IPFIX flow collector. Process plugins enrich the
  flows with application information (DNS, HTTP, TLS, ...) and statistics
  of the communication.

  This package contains the raw input, IPFIX and text output, flow cache
  and all process plugins except QUIC.
endef

define Package/ipfixprobe/config
	source "$(SOURCE)/Config.in"
endef

define Package/ipfixprobe/conffiles
/etc/config/ipfixprobe
endef

define Package/ipfixprobe-plugin-quic
  $(call Package/ipfixprobe/Default)
  DEPENDS:=+ipfixprobe +libopenssl
  TITLE:=ipfixprobe QUIC process plugin
endef

define Package/ipfixprobe-plugin-quic/description
  ipfixprobe process plugin that decrypts QUIC Initial packets and
  exports the SNI and other QUIC information.
endef

define Package/ipfixprobe-output-unirec
  $(call Package/ipfixprobe/Default)
  DEPENDS:=+ipfixprobe +libunirec +libtrap
  TITLE:=ipfixprobe UniRec output plugin
endef

define Package/ipfixprobe-output-unirec/description
  ipfixprobe output plugin that sends flows in the UniRec format over a
  NEMEA libtrap interface (e.g. a UNIX socket).
endef

define Package/ipfixprobe-input-pcap
  $(call Package/ipfixprobe/Default)
  DEPENDS:=+ipfixprobe +libpcap
  TITLE:=ipfixprobe PCAP input plugin
endef

define Package/ipfixprobe-input-pcap/description
  ipfixprobe input plugin that reads packets from PCAP files or captures
  them with libpcap.
endef

# UniRec support makes process plugins link libunirec, so enable it only
# when the UniRec output is built.
NEMEA:=$(if $(CONFIG_PACKAGE_ipfixprobe-output-unirec),ON,OFF)

CMAKE_OPTIONS += \
	-DENABLE_RPMBUILD=OFF \
	-DENABLE_TESTS=OFF \
	-DENABLE_INPUT_PCAP=ON \
	-DENABLE_PROCESS_QUIC=ON \
	-DENABLE_UBUS=ON \
	-DENABLE_NEMEA=$(NEMEA) \
	-DENABLE_OUTPUT_UNIREC=$(NEMEA) \
	-DUR_PROCESSOR=$(STAGING_DIR)/host/bin/ur_processor.sh \
	-DFETCHCONTENT_FULLY_DISCONNECTED=ON \
	-DFETCHCONTENT_SOURCE_DIR_TELEMETRY=$(PKG_BUILD_DIR)/telemetry

TARGET_CXXFLAGS += \
	-DIPXP_FLOW_CACHE_SIZE=$(IPFIXPROBE_FLOW_CACHE_SIZE) \
	-DIPXP_FLOW_LINE_SIZE=$(IPFIXPROBE_FLOW_CACHELINE_SIZE)

# Unpack telemetry before patching, so that patches can modify it too.
define Build/Prepare
	$(PKG_UNPACK)
	zstdcat $(DL_DIR)/telemetry-$(TELEMETRY_VERSION).tar.zst | $(TAR) -C $(PKG_BUILD_DIR) -xf -
	mv $(PKG_BUILD_DIR)/telemetry-$(TELEMETRY_VERSION) $(PKG_BUILD_DIR)/telemetry
	$(Build/Patch)
endef

PLUGIN_DIR:=/usr/lib/ipfixprobe

define Package/ipfixprobe/install
	$(INSTALL_DIR) $(1)/usr/bin
	$(INSTALL_BIN) $(PKG_INSTALL_DIR)/usr/bin/ipfixprobe $(1)/usr/bin/

	$(INSTALL_DIR) $(1)$(PLUGIN_DIR)/input $(1)$(PLUGIN_DIR)/output \
		$(1)$(PLUGIN_DIR)/process $(1)$(PLUGIN_DIR)/storage
	$(CP) $(PKG_INSTALL_DIR)$(PLUGIN_DIR)/input/libipfixprobe-input-raw.so $(1)$(PLUGIN_DIR)/input/
	$(CP) \
		$(PKG_INSTALL_DIR)$(PLUGIN_DIR)/output/libipfixprobe-output-ipfix.so \
		$(PKG_INSTALL_DIR)$(PLUGIN_DIR)/output/libipfixprobe-output-text.so \
		$(1)$(PLUGIN_DIR)/output/
	$(CP) $(PKG_INSTALL_DIR)$(PLUGIN_DIR)/process/*.so $(1)$(PLUGIN_DIR)/process/
	rm -f $(1)$(PLUGIN_DIR)/process/libipfixprobe-process-quic.so
	$(CP) $(PKG_INSTALL_DIR)$(PLUGIN_DIR)/storage/*.so $(1)$(PLUGIN_DIR)/storage/

	# Several process plugins have DT_NEEDED on the IPFIX output plugin
	# and there is no RPATH, make it resolvable by the dynamic loader.
	$(LN) ipfixprobe/output/libipfixprobe-output-ipfix.so $(1)/usr/lib/

	$(INSTALL_DIR) $(1)/etc/init.d
	$(INSTALL_BIN) ./files/init.d/ipfixprobe $(1)/etc/init.d/

	$(INSTALL_DIR) $(1)/etc/config
	$(INSTALL_CONF) ./files/config/ipfixprobe $(1)/etc/config/
endef

define Package/ipfixprobe-plugin-quic/install
	$(INSTALL_DIR) $(1)$(PLUGIN_DIR)/process
	$(CP) $(PKG_INSTALL_DIR)$(PLUGIN_DIR)/process/libipfixprobe-process-quic.so $(1)$(PLUGIN_DIR)/process/
endef

define Package/ipfixprobe-output-unirec/install
	$(INSTALL_DIR) $(1)$(PLUGIN_DIR)/output
	$(CP) $(PKG_INSTALL_DIR)$(PLUGIN_DIR)/output/libipfixprobe-output-unirec.so $(1)$(PLUGIN_DIR)/output/
endef

define Package/ipfixprobe-input-pcap/install
	$(INSTALL_DIR) $(1)$(PLUGIN_DIR)/input
	$(CP) $(PKG_INSTALL_DIR)$(PLUGIN_DIR)/input/libipfixprobe-input-pcap.so $(1)$(PLUGIN_DIR)/input/
endef

$(eval $(call BuildPackage,ipfixprobe))
$(eval $(call BuildPackage,ipfixprobe-plugin-quic))
$(eval $(call BuildPackage,ipfixprobe-output-unirec))
$(eval $(call BuildPackage,ipfixprobe-input-pcap))

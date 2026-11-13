include $(TOPDIR)/rules.mk

PKG_NAME:=nemea-framework
PKG_RELEASE:=1

PKG_SOURCE_PROTO:=git
PKG_SOURCE_URL:=https://github.com/CESNET/Nemea-Framework.git
PKG_SOURCE_DATE:=2026-08-24
PKG_SOURCE_VERSION:=a3fead05d73f4b0335c6d08539682d1d7aa7aaf3
PKG_MIRROR_HASH:=5f26f5c0c091a146768eb56ad0e52977552df008e256d42a57d00ced65384b89

PKG_MAINTAINER:=Tomas Cejka <cejkat@cesnet.cz>
PKG_LICENSE:=BSD-3-Clause
PKG_LICENSE_FILES:=libtrap/COPYING unirec/COPYING common/COPYING

PKG_FIXUP:=autoreconf
PKG_INSTALL:=1
PKG_BUILD_PARALLEL:=1

PKG_CONFIG_DEPENDS:= \
	CONFIG_NEMEA_LIBTRAP_BUFFER_COUNT \
	CONFIG_NEMEA_LIBTRAP_BUFFER_SIZE \
	CONFIG_NEMEA_LIBTRAP_IFC_MAX_CLIENTS

# The values are empty while libtrap is not selected (its menu is hidden), but a package that
# depends on it is still built first. Keep the defaults in sync with Config.in.
LIBTRAP_BUFFER_COUNT:=$(or $(CONFIG_NEMEA_LIBTRAP_BUFFER_COUNT),50)
LIBTRAP_BUFFER_SIZE:=$(or $(CONFIG_NEMEA_LIBTRAP_BUFFER_SIZE),5000)
LIBTRAP_IFC_MAX_CLIENTS:=$(or $(CONFIG_NEMEA_LIBTRAP_IFC_MAX_CLIENTS),8)

include $(INCLUDE_DIR)/package.mk

define Package/nemea-framework/Default
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=NEMEA
  URL:=https://github.com/CESNET/Nemea-Framework
  VARIANT:=nossl
  DEFAULT_VARIANT:=1
endef

define Package/libtrap
  $(call Package/nemea-framework/Default)
  SECTION:=libs
  TITLE:=NEMEA libtrap communication library
endef

define Package/libtrap/description
  libtrap is the communication library of NEMEA modules. It transfers
  messages (e.g. UniRec flow records) between modules over UNIX sockets,
  TCP, files and other interfaces. Built without TLS support.
endef

define Package/libtrap-openssl
  $(call Package/nemea-framework/Default)
  SECTION:=libs
  DEPENDS:=+libopenssl
  TITLE:=NEMEA libtrap communication library (OpenSSL)
  VARIANT:=openssl
  DEFAULT_VARIANT:=
  PROVIDES:=libtrap
endef

define Package/libtrap-openssl/description
  libtrap is the communication library of NEMEA modules. It transfers
  messages (e.g. UniRec flow records) between modules over UNIX sockets,
  TCP, files and other interfaces. Built with OpenSSL, which adds the TLS
  interface. It can replace libtrap without rebuilding its users.
endef

define Package/libtrap/config
	source "$(SOURCE)/Config.in"
endef

define Package/libunirec
  $(call Package/nemea-framework/Default)
  SECTION:=libs
  DEPENDS:=+libtrap
  TITLE:=NEMEA UniRec library
endef

define Package/libunirec/description
  Library for creating and processing UniRec records, the record format
  used by NEMEA modules.
endef

define Package/libunirecxx
  $(call Package/nemea-framework/Default)
  SECTION:=libs
  DEPENDS:=+libunirec +libstdcpp
  TITLE:=NEMEA UniRec C++ library
endef

define Package/libunirecxx/description
  C++ interface to UniRec records and libtrap interfaces (unirec++).
endef

define Package/libnemea-common
  $(call Package/nemea-framework/Default)
  SECTION:=libs
  DEPENDS:=+libstdcpp
  TITLE:=NEMEA common data structures library
endef

define Package/libnemea-common/description
  Common data structures (hash tables, prefix trees, ...) used by NEMEA
  modules.
endef

define Package/nemea-trap-stats
  $(call Package/nemea-framework/Default)
  DEPENDS:=+libtrap
  TITLE:=NEMEA libtrap interface statistics tool
endef

define Package/nemea-trap-stats/description
  trap_stats prints statistics of libtrap interfaces of a running NEMEA
  module.
endef

define Package/nemea-framework
  $(call Package/nemea-framework/Default)
  DEPENDS:=+libtrap +libunirec +libunirecxx +libnemea-common +nemea-trap-stats
  TITLE:=NEMEA system libraries (meta package)
endef

define Package/nemea-framework/description
  Meta package that installs all NEMEA framework libraries and tools.
  NEMEA is a system for network traffic analysis and anomaly detection.
endef

CONFIGURE_ARGS += \
	--enable-shared \
	--enable-static \
	--disable-silent-rules \
	--disable-python \
	--disable-pycommon \
	--disable-pytrap \
	--disable-examples \
	--disable-tests \
	--without-libxml2 \
	--with-ifcbuffercount=$(LIBTRAP_BUFFER_COUNT) \
	--with-ifcbuffersize=$(LIBTRAP_BUFFER_SIZE) \
	--with-ifcmaxclients=$(LIBTRAP_IFC_MAX_CLIENTS)

# The OpenSSL variant only builds libtrap.
ifeq ($(BUILD_VARIANT),openssl)
  CONFIGURE_ARGS += \
	--with-openssl \
	--disable-unirec \
	--disable-common
else
  CONFIGURE_ARGS += --without-openssl
endif

# Only the variant without OpenSSL is staged, so that the libtrap.pc file
# does not make other packages link with OpenSSL.
ifeq ($(BUILD_VARIANT),nossl)
define Build/InstallDev
	$(INSTALL_DIR) $(2)/bin
	$(INSTALL_BIN) $(PKG_BUILD_DIR)/unirec/ur_processor.sh $(2)/bin/
	$(INSTALL_BIN) $(PKG_BUILD_DIR)/unirec/ur_values.sh $(2)/bin/

	$(INSTALL_DIR) $(1)/usr/include
	$(CP) \
		$(PKG_INSTALL_DIR)/usr/include/libtrap \
		$(PKG_INSTALL_DIR)/usr/include/unirec \
		$(PKG_INSTALL_DIR)/usr/include/unirec++ \
		$(PKG_INSTALL_DIR)/usr/include/nemea-common \
		$(1)/usr/include/

	$(INSTALL_DIR) $(1)/usr/lib
	$(CP) $(PKG_INSTALL_DIR)/usr/lib/lib*.{a,so*} $(1)/usr/lib/

	$(INSTALL_DIR) $(1)/usr/lib/pkgconfig
	$(CP) $(PKG_INSTALL_DIR)/usr/lib/pkgconfig/*.pc $(1)/usr/lib/pkgconfig/
endef
endif

define Package/libtrap/install
	$(INSTALL_DIR) $(1)/usr/lib
	$(CP) $(PKG_INSTALL_DIR)/usr/lib/libtrap.so.* $(1)/usr/lib/
endef

Package/libtrap-openssl/install = $(Package/libtrap/install)

define Package/libunirec/install
	$(INSTALL_DIR) $(1)/usr/lib
	$(CP) $(PKG_INSTALL_DIR)/usr/lib/libunirec.so.* $(1)/usr/lib/
endef

define Package/libunirecxx/install
	$(INSTALL_DIR) $(1)/usr/lib
	$(CP) $(PKG_INSTALL_DIR)/usr/lib/libunirec++.so.* $(1)/usr/lib/
endef

define Package/libnemea-common/install
	$(INSTALL_DIR) $(1)/usr/lib
	$(CP) $(PKG_INSTALL_DIR)/usr/lib/libnemea-common.so.* $(1)/usr/lib/
endef

define Package/nemea-trap-stats/install
	$(INSTALL_DIR) $(1)/usr/bin
	$(INSTALL_BIN) $(PKG_INSTALL_DIR)/usr/bin/trap_stats $(1)/usr/bin/
endef

define Package/nemea-framework/install
	true
endef

$(eval $(call BuildPackage,libtrap))
$(eval $(call BuildPackage,libtrap-openssl))
$(eval $(call BuildPackage,libunirec))
$(eval $(call BuildPackage,libunirecxx))
$(eval $(call BuildPackage,libnemea-common))
$(eval $(call BuildPackage,nemea-trap-stats))
$(eval $(call BuildPackage,nemea-framework))

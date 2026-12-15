include $(TOPDIR)/rules.mk

PKG_NAME:=marmotd
PKG_VERSION:=0.1.0
PKG_RELEASE:=1

PKG_SOURCE_PROTO:=git
PKG_SOURCE_URL:=https://github.com/CESNET/marmot.git
PKG_SOURCE_VERSION:=97b2f41dc4569ac010fc254982e8ce2491fa93a4
PKG_MIRROR_HASH:=79e6087a63b1f2ba7f52b2d89ffe12578e2843935820ff23c90cf929c05d2d6b

PKG_MAINTAINER:=Dávid Benko <benko@cesnet.cz>
PKG_LICENSE:=BSD-3-Clause
PKG_LICENSE_FILES:=LICENSE

# uclient.h includes the header of ustream-ssl, which the daemon loads at run time.
PKG_BUILD_DEPENDS:=ustream-ssl
PKG_BUILD_PARALLEL:=1
PKG_CONFIG_DEPENDS:=CONFIG_PACKAGE_marmot-mod-flows CONFIG_PACKAGE_marmot-mod-snmp \
	CONFIG_PACKAGE_marmot-mod-email

include $(INCLUDE_DIR)/package.mk
include $(INCLUDE_DIR)/cmake.mk

define Package/marmotd
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=Marmot
  URL:=https://github.com/CESNET/marmot
  TITLE:=Network monitoring daemon
  DEPENDS:=+libstdcpp +libubox +libubus +libuci +libblobmsg-json +libjson-c +libuclient +ca-bundle +kmod-nf-conntrack-netlink
  # nlbwmon zeroes the conntrack counters that the traffic source reads. CONFLICTS does not reach
  # apk packages, a dependency with "!" does.
  EXTRA_DEPENDS:=!nlbwmon (>=0)
endef

define Package/marmotd/description
  Marmot is a monitoring daemon for small networks.
  It discovers devices, tracks per-device traffic and monitors link
  status and router resource usage. It writes alerts to the system log
  and can send notifications via configured channels.
endef

define Package/marmotd/conffiles
/etc/config/marmot
endef

# The default postinst only starts a service, which does nothing for one that runs. An upgrade
# has to restart marmotd, or it goes on with the binary that was replaced.
# marmotd trusts the wall time once ntpd reports a sync to its hotplug hook. An ntpd that synced
# before the install reports it again only every 11 minutes, a restart of it does so at once.
define Package/marmotd/postinst
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	[ "$${PKG_UPGRADE}" != 1 ] || /etc/init.d/marmot restart
	[ -e /var/run/marmot/time-synced ] || ! /etc/init.d/sysntpd running ||
		/etc/init.d/sysntpd restart
}
exit 0
endef

define Package/marmot-mod-flows
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=Marmot
  URL:=https://github.com/CESNET/marmot
  TITLE:=Flow analysis for Marmot
  DEPENDS:=+marmotd +libtrap +libunirec +libatomic +ipfixprobe +ipfixprobe-output-unirec
  # C++ objects cross the plugin boundary, so a plugin works only with the marmotd of its build.
  # LuCI is pinned the same way, as it reads the API of that marmotd.
  EXTRA_DEPENDS:=marmotd (=$(PKG_VERSION)-r$(PKG_RELEASE))
endef

define Package/marmot-mod-flows/description
  Plugin of marmotd that reads the flows of ipfixprobe and learns open
  ports, SSH banners and mDNS names of the devices from them. It sets up
  the ipfixprobe profile marmot for the monitored networks.
endef

# marmotd loads the plugin at start, so a running marmotd is restarted (one that is stopped or
# disabled stays so). Removing the plugin deletes the profile that it made and restarts marmotd,
# which drops the plugin.
define Package/marmot-mod-flows/postinst
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	/etc/init.d/marmot running && /etc/init.d/marmot restart
}
exit 0
endef

define Package/marmot-mod-flows/postrm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	uci -q delete ipfixprobe.marmot && uci commit ipfixprobe
	[ -x /etc/init.d/ipfixprobe ] && /etc/init.d/ipfixprobe reload
	/etc/init.d/marmot running && /etc/init.d/marmot restart
}
exit 0
endef

define Package/marmot-mod-snmp
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=Marmot
  URL:=https://github.com/CESNET/marmot
  TITLE:=Managed switches for Marmot
  DEPENDS:=+marmotd
  EXTRA_DEPENDS:=marmotd (=$(PKG_VERSION)-r$(PKG_RELEASE))
endef

define Package/marmot-mod-snmp/description
  Plugin of marmotd that polls managed switches with SNMPv2c for their
  ports, traffic, LLDP neighbours and the ports of the known devices.
endef

# marmotd loads the plugin at start, so a running marmotd is restarted when the plugin is
# installed or removed (one that is stopped or disabled stays so).
define Package/marmot-mod-snmp/postinst
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	/etc/init.d/marmot running && /etc/init.d/marmot restart
}
exit 0
endef

define Package/marmot-mod-snmp/postrm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	/etc/init.d/marmot running && /etc/init.d/marmot restart
}
exit 0
endef

define Package/marmot-mod-email
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=Marmot
  URL:=https://github.com/CESNET/marmot
  TITLE:=E-mail notifications for Marmot
  DEPENDS:=+marmotd
  EXTRA_DEPENDS:=marmotd (=$(PKG_VERSION)-r$(PKG_RELEASE))
endef

define Package/marmot-mod-email/description
  Plugin of marmotd that sends the alerts by e-mail through an SMTP
  server, over implicit TLS or STARTTLS.
endef

# marmotd loads the plugin at start, so a running marmotd is restarted when the plugin is
# installed or removed (one that is stopped or disabled stays so).
define Package/marmot-mod-email/postinst
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	/etc/init.d/marmot running && /etc/init.d/marmot restart
}
exit 0
endef

define Package/marmot-mod-email/postrm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	/etc/init.d/marmot running && /etc/init.d/marmot restart
}
exit 0
endef

define Package/luci-app-marmot
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=3. Applications
  URL:=https://github.com/CESNET/marmot
  TITLE:=LuCI app for Marmot
  DEPENDS:=+marmotd +luci-base
  EXTRA_DEPENDS:=marmotd (=$(PKG_VERSION)-r$(PKG_RELEASE))
  PKGARCH:=all
endef

define Package/luci-app-marmot/description
  User interface for the Marmot network monitoring daemon
endef

CMAKE_OPTIONS += \
	-DMARMOT_BUILD_TESTS=OFF \
	-DMARMOT_MOD_FLOWS=$(if $(CONFIG_PACKAGE_marmot-mod-flows),ON,OFF) \
	-DMARMOT_MOD_SNMP=$(if $(CONFIG_PACKAGE_marmot-mod-snmp),ON,OFF) \
	-DMARMOT_MOD_EMAIL=$(if $(CONFIG_PACKAGE_marmot-mod-email),ON,OFF)

define Package/marmotd/install
	$(INSTALL_DIR) $(1)/usr/sbin
	$(INSTALL_BIN) $(PKG_INSTALL_DIR)/usr/sbin/marmotd $(1)/usr/sbin/

	$(INSTALL_DIR) $(1)/etc/init.d
	$(INSTALL_BIN) $(PKG_BUILD_DIR)/files/etc/init.d/marmot $(1)/etc/init.d/

	$(INSTALL_DIR) $(1)/etc/config
	$(INSTALL_CONF) $(PKG_BUILD_DIR)/files/etc/config/marmot $(1)/etc/config/

	$(INSTALL_DIR) $(1)/etc/hotplug.d/ntp
	$(INSTALL_BIN) $(PKG_BUILD_DIR)/files/etc/hotplug.d/ntp/25-marmot $(1)/etc/hotplug.d/ntp/

	$(INSTALL_DIR) $(1)/lib/upgrade/keep.d
	$(INSTALL_DATA) $(PKG_BUILD_DIR)/files/lib/upgrade/keep.d/marmot $(1)/lib/upgrade/keep.d/
endef

define Package/marmot-mod-flows/install
	$(INSTALL_DIR) $(1)/usr/lib/marmot/modules
	$(INSTALL_BIN) $(PKG_INSTALL_DIR)/usr/lib/marmot/modules/flows.so $(1)/usr/lib/marmot/modules/

	$(INSTALL_DIR) $(1)/usr/libexec
	$(INSTALL_BIN) $(PKG_INSTALL_DIR)/usr/libexec/marmot-flows-profile $(1)/usr/libexec/

	$(INSTALL_DIR) $(1)/usr/share/marmot
	$(INSTALL_DATA) $(PKG_INSTALL_DIR)/usr/share/marmot/dnssd-txt.conf $(1)/usr/share/marmot/
endef

define Package/marmot-mod-snmp/install
	$(INSTALL_DIR) $(1)/usr/lib/marmot/modules
	$(INSTALL_BIN) $(PKG_INSTALL_DIR)/usr/lib/marmot/modules/snmp.so $(1)/usr/lib/marmot/modules/
endef

define Package/marmot-mod-email/install
	$(INSTALL_DIR) $(1)/usr/lib/marmot/modules
	$(INSTALL_BIN) $(PKG_INSTALL_DIR)/usr/lib/marmot/modules/email.so $(1)/usr/lib/marmot/modules/

	$(INSTALL_DIR) $(1)/usr/libexec
	$(INSTALL_BIN) $(PKG_INSTALL_DIR)/usr/libexec/marmot-smtp $(1)/usr/libexec/
endef

# The LuCI sources are in the repository of the daemon, so that the versions match.
define Package/luci-app-marmot/install
	$(INSTALL_DIR) $(1)/www
	if [ -d $(PKG_BUILD_DIR)/luci-app-marmot/htdocs ]; then \
		$(CP) $(PKG_BUILD_DIR)/luci-app-marmot/htdocs/. $(1)/www/; \
	fi
	if [ -d $(PKG_BUILD_DIR)/luci-app-marmot/root ]; then \
		$(CP) $(PKG_BUILD_DIR)/luci-app-marmot/root/. $(1)/; \
	fi
endef

define Package/luci-app-marmot/postinst
[ -n "$${IPKG_INSTROOT}" ] || {
	rm -f /tmp/luci-indexcache.*
	rm -rf /tmp/luci-modulecache/
	/etc/init.d/rpcd reload 2>/dev/null
	exit 0
}
endef

$(eval $(call BuildPackage,marmotd))
$(eval $(call BuildPackage,marmot-mod-flows))
$(eval $(call BuildPackage,marmot-mod-snmp))
$(eval $(call BuildPackage,marmot-mod-email))
$(eval $(call BuildPackage,luci-app-marmot))

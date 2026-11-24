'use strict';
'require ui';
'require uci';
'require view';
'require form';
'require validation';
'require tools.widgets as widgets';

return view.extend({
	render: function(data) {
		var m, s, o;

		m = new form.Map('ipfixprobe', _('IPFIX exporter'));

		s = m.section(form.TypedSection, 'profile', 'Export profiles', 'List of exporting processes');
		s.anonymous = false;
		s.addremove = true;

		s.tab('main', 'Main options');
		s.tab('ipfix', 'IPFIX Collector');
		s.tab('unirec', 'UniRec');
		s.tab('advanced', 'Advanced options');

		o = s.taboption('main', form.Flag, 'enabled', _('Enabled'));
		o.default = '0';
		o.rmempty = false;

		o = s.taboption('main', widgets.DeviceSelect, 'interfaces', _('Monitored interface'));
		o.multiple = true;
		o.noaliases = true;
		o.rmempty = false;

		o = s.taboption('main', form.DynamicList, 'plugins', _('List of plugins'),
			_('Enable one or more processing plugins. Plugin with parameters must be entered as a custom string, see manual of ipfixprobe for details - <a href="https://github.com/CESNET/ipfixprobe/" target="_blank">https://github.com/CESNET/ipfixprobe/</a>'));
		o.rmempty = false;
		o.value('basicplus', 'BASICPLUS (extended IP and TCP header fields)');
		o.value('bstats', 'BSTATS (burst packet stats)');
		o.value('dns', 'DNS');
		o.value('dnssd', 'DNS-Service Discovery');
		o.value('dnssd;txt', 'DNS-Service Discovery with extended TXT');
		o.value('flowhash', 'Flow hash');
		o.value('http', 'HTTP');
		o.value('icmp', 'ICMP');
		o.value('idpcontent', 'IDPCONTENT (initial data packets content)');
		o.value('mqtt', 'MQTT');
		o.value('netbios', 'Netbios');
		o.value('osquery', 'OSQuery');
		o.value('ovpn', 'OpenVPN');
		o.value('passivedns', 'Passive DNS (dumped DNS data)');
		o.value('phists', 'PHISTS (packet histograms - payload sizes and interpacket times)');
		o.value('pstats', 'PSTATS (Per-Packet-Information)');
		o.value('quic', 'QUIC (requires ipfixprobe-plugin-quic)');
		o.value('smtp', 'SMTP');
		o.value('ssadetector', 'SSA detector (SYN-SYNACK-ACK sequences)');
		o.value('ssdp', 'SSDP');
		o.value('tls', 'TLS');
		o.value('vlan', 'VLAN');
		o.value('wg', 'WireGuard');

		o = s.taboption('main', form.Flag, 'split_biflow', _('Split biflow'));
		o.default = '0';
		o.rmempty = false;

		o = s.taboption('main', form.ListValue, 'output', _('Output'),
			_('UniRec output requires the ipfixprobe-output-unirec package.'));
		o.value('ipfix', _('IPFIX collector'));
		o.value('unirec', _('UniRec (NEMEA libtrap interface)'));
		o.default = 'ipfix';

		o = s.taboption('ipfix', form.Value, 'ipfix_host', _('IPFIX Collector address'));
		o.depends('output', 'ipfix');
		o.datatype = 'host';

		o = s.taboption('ipfix', form.Value, 'ipfix_port', _('IPFIX Collector port'));
		o.depends('output', 'ipfix');
		o.datatype = 'port';

		o = s.taboption('ipfix', form.Value, 'ipfix_mtu', _('IPFIX Collector MTU'));
		o.depends('output', 'ipfix');
		o.datatype = 'uinteger';
		o.default = '1452';
		o.rmempty = false;

		o = s.taboption('ipfix', form.Flag, 'ipfix_udp', _('Use UDP'));
		o.depends('output', 'ipfix');
		o.default = '1';
		o.rmempty = false;

		o = s.taboption('main', form.Value, 'link', _('Observation ID'), _('Identification of link'));
		o.datatype = 'uinteger';
		o.default = '1';
		o.rmempty = false;

		o = s.taboption('main', form.Value, 'dir', _('Interface ID'), _('Identification of interface'));
		o.datatype = 'uinteger';
		o.default = '0';
		o.rmempty = false;

		o = s.taboption('unirec', form.Value, 'unirec_ifc', _('libtrap interface'),
			_('libtrap output interface specifier, e.g. <code>u:marmot-flows</code> for a UNIX socket. Several comma-separated interfaces can be used together with a plugin mapping.'));
		o.depends('output', 'unirec');
		o.placeholder = 'u:ipfixprobe-<profile>';

		o = s.taboption('unirec', form.Value, 'unirec_plugins', _('Plugin mapping'),
			_('Plugin-interface mapping, e.g. <code>(dns,http),tls</code> exports DNS and HTTP fields to the first interface and TLS fields to the second one. By default all enabled plugins are exported to one interface.'));
		o.depends('output', 'unirec');

		o = s.taboption('advanced', form.Value, 'active_timeout', _('Active timeout'),
			_('Split long flows into at most N seconds flow records.'));
		o.datatype = 'uinteger';
		o.default = '300';

		o = s.taboption('advanced', form.Value, 'inactive_timeout', _('Inactive timeout'),
			_('Export a flow record after N seconds of inactivity.'));
		o.datatype = 'uinteger';
		o.default = '30';

		o = s.taboption('advanced', form.Value, 'raw_blocks', _('Number of blocks'),
			_('Number of allocated blocks for capturing from NIC.'));
		o.datatype = 'uinteger';
		o.default = '16';

		o = s.taboption('advanced', form.Value, 'raw_packetsinblock', _('Packets in block'),
			_('Number of packets in a block read from NIC.'));
		o.datatype = 'uinteger';
		o.default = '16';

		o = s.taboption('advanced', form.Value, 'cache_size', _('Size of flow cache'),
			_('Number of entries given by an exponent 2**N.'));
		o.datatype = 'and(uinteger,min(4),max(30))';
		o.default = '10';

		o = s.taboption('advanced', form.Value, 'cache_line', _('Size of flow cache line'),
			_('Number of entries given by an exponent 2**N.'));
		o.datatype = 'and(uinteger,max(30))';
		o.default = '2';

		o = s.taboption('advanced', form.Flag, 'respawn', _('Respawn'),
			_('Enable respawn of crashed process.'));
		o.default = '1';

		o = s.taboption('advanced', form.Value, 'respawn_threshold', _('Respawn threshold'),
			_('Timeout in seconds for restarting a service after it closes.'));
		o.datatype = 'uinteger';
		o.default = '3600';

		o = s.taboption('advanced', form.Value, 'respawn_timeout', _('Respawn timeout'),
			_('Maximum time in seconds to wait for a process respawn to complete.'));
		o.datatype = 'uinteger';
		o.default = '5';

		o = s.taboption('advanced', form.Value, 'respawn_retry', _('Respawn retry'),
			_('Maximum number of times to attempt respawning before giving up, 0 means never stop trying to respawn.'));
		o.datatype = 'uinteger';
		o.default = '5';

		o = s.taboption('advanced', form.Value, 'core', _('Core dump size'),
			_('Maximum size of a core dump in bytes, 0 disables core dumps.'));
		o.datatype = 'or(uinteger,"unlimited")';
		o.value('0', _('Disabled'));
		o.value('unlimited', _('Unlimited'));
		o.default = '0';

		return m.render();
	}
})

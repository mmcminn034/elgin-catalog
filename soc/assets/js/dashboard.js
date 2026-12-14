// Dashboard data and rendering
window.SOC = window.SOC || {};

SOC.sampleData = {
  bots: [
    { name: 'CISO Agent', status: 'online', role: 'Risk posture & reporting' },
    { name: 'Cyber Analyst', status: 'online', role: 'Alert triage & investigation' },
    { name: 'Threat Hunter', status: 'busy', role: 'Proactive hunting' },
    { name: 'Red Team', status: 'online', role: 'Simulation & assessment' }
  ],
  alerts: [
    { severity: 'critical', title: 'Suspicious login from new location', source: 'Entra ID', status: 'Open', age: '12m' },
    { severity: 'high', title: 'Phishing email reported by user', source: 'Defender for Office', status: 'Investigating', age: '34m' },
    { severity: 'medium', title: 'Unusual MFA prompt volume', source: 'Entra ID', status: 'Open', age: '1h' },
    { severity: 'high', title: 'Potential malware on endpoint', source: 'Defender for Endpoint', status: 'Contained', age: '2h' },
    { severity: 'low', title: 'Failed login attempts', source: 'Entra ID', status: 'Closed', age: '4h' }
  ],
  activity: [
    { time: '2 min ago', text: 'Threat Hunter completed hypothesis scan on Acme Corp — no new findings' },
    { time: '8 min ago', text: 'Analyst recommended quarantine for phishing report #PH-4821' },
    { time: '15 min ago', text: 'CISO generated daily risk summary for Globex Inc' },
    { time: '27 min ago', text: 'Red Team simulation completed — 2 configuration findings noted' }
  ]
};

SOC.loadDashboard = function() {
  SOC.renderBots();
  SOC.renderAlerts();
  SOC.renderActivity();
};

SOC.renderBots = function() {
  const container = document.getElementById('bot-list');
  container.innerHTML = SOC.sampleData.bots.map(bot => `
    <div class="bot-item">
      <div>
        <div class="bot-name">${bot.name}</div>
        <div style="font-size:0.8rem;color:var(--text-muted)">${bot.role}</div>
      </div>
      <span class="bot-status status-${bot.status}">${bot.status}</span>
    </div>
  `).join('');
};

SOC.renderAlerts = function() {
  const tbody = document.querySelector('#alert-table tbody');
  tbody.innerHTML = SOC.sampleData.alerts.map(alert => `
    <tr>
      <td class="sev-${alert.severity}">${alert.severity.toUpperCase()}</td>
      <td>${alert.title}</td>
      <td>${alert.source}</td>
      <td>${alert.status}</td>
      <td>${alert.age}</td>
    </tr>
  `).join('');
};

SOC.renderActivity = function() {
  const container = document.getElementById('activity-feed');
  container.innerHTML = SOC.sampleData.activity.map(item => `
    <div class="activity-item">
      <div>${item.text}</div>
      <div class="activity-time">${item.time}</div>
    </div>
  `).join('');
};

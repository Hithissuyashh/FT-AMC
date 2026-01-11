import { useState, useEffect } from 'react';

const App = () => {
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    // Add global styles
    const styleElement = document.createElement('style');
    styleElement.innerHTML = `
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      body {
        margin: 0;
        padding: 0;
        overflow-x: hidden;
      }
      #root {
        margin: 0;
        padding: 0;
      }
    `;
    document.head.appendChild(styleElement);

    const fetchState = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/state');
        if (!response.ok) throw new Error('Connection lost');
        const data = await response.json();
        setState(data);
        setError(null);
        setLastUpdate(new Date());
      } catch (err) {
        setError('SIGNAL LOST');
      } finally {
        setLoading(false);
      }
    };

    fetchState();
    const interval = setInterval(fetchState, 1000);
    return () => {
      clearInterval(interval);
      document.head.removeChild(styleElement);
    };
  }, []);

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }) + '.' + String(Math.floor((timestamp % 1) * 100)).padStart(2, '0');
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    }).toUpperCase();
  };

  return (
    <div style={styles.container}>
      {/* Scan line effect overlay */}
      <div style={styles.scanlineOverlay} />
      
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.logoContainer}>
            <div style={styles.logo}>◈</div>
            <div style={styles.logoText}>
              <span style={styles.logoTitle}>MISSION CONTROL</span>
              <span style={styles.logoSubtitle}>FAULT TOLERANT SYSTEM MONITOR</span>
            </div>
          </div>
        </div>
        <div style={styles.headerCenter}>
          <div style={styles.missionBadge}>
            <span style={styles.missionLabel}>ACTIVE MISSION</span>
            <span style={styles.missionCode}>FTSS-2025-ALPHA</span>
          </div>
        </div>
        <div style={styles.headerRight}>
          <div style={styles.statusIndicator}>
            <div style={{
              ...styles.statusDot,
              backgroundColor: error ? '#ff3333' : '#00ff88',
              boxShadow: error ? '0 0 10px #ff3333' : '0 0 10px #00ff88',
              animation: 'pulse 2s infinite',
            }} />
            <span style={styles.statusText}>{error ? 'OFFLINE' : 'ONLINE'}</span>
          </div>
          <div style={styles.timestamp}>
            <span style={styles.timestampLabel}>SYS TIME</span>
            <span style={styles.timestampValue}>{lastUpdate.toLocaleTimeString('en-US', { hour12: false })}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={styles.main}>
        {loading ? (
          <div style={styles.loadingContainer}>
            <div style={styles.loadingSpinner} />
            <span style={styles.loadingText}>ESTABLISHING LINK...</span>
          </div>
        ) : error ? (
          <div style={styles.errorContainer}>
            <div style={styles.errorIcon}>⚠</div>
            <span style={styles.errorText}>{error}</span>
            <span style={styles.errorSubtext}>ATTEMPTING RECONNECTION...</span>
          </div>
        ) : state && (
          <>
            {/* Role Assignment Panel */}
            <section style={styles.roleSection}>
              <div style={styles.sectionHeader}>
                <div style={styles.sectionIcon}>◆</div>
                <h2 style={styles.sectionTitle}>ROLE ASSIGNMENT</h2>
                <div style={styles.sectionLine} />
              </div>
              
              <div style={styles.roleGrid}>
                {/* Primary Role Card */}
                <div style={styles.rolePrimaryCard}>
                  <div style={styles.roleCardHeader}>
                    <span style={styles.roleLabel}>PRIMARY</span>
                    <div style={styles.roleBadgePrimary}>ACTIVE</div>
                  </div>
                  <div style={styles.roleCardBody}>
                    <div style={styles.roleIconPrimary}>●</div>
                    <span style={styles.roleValue}>{state.primary}</span>
                  </div>
                  <div style={styles.roleCardFooter}>
                    <span style={styles.roleFooterText}>MAIN EXECUTION PATH</span>
                  </div>
                  <div style={styles.rolePrimaryGlow} />
                </div>

                {/* Secondary Role Card */}
                <div style={styles.roleSecondaryCard}>
                  <div style={styles.roleCardHeader}>
                    <span style={styles.roleLabel}>SECONDARY</span>
                    <div style={styles.roleBadgeSecondary}>STANDBY</div>
                  </div>
                  <div style={styles.roleCardBody}>
                    <div style={styles.roleIconSecondary}>○</div>
                    <span style={styles.roleValue}>{state.secondary}</span>
                  </div>
                  <div style={styles.roleCardFooter}>
                    <span style={styles.roleFooterText}>FAILOVER READY</span>
                  </div>
                  <div style={styles.roleSecondaryGlow} />
                </div>
              </div>
            </section>

            {/* Task Health Monitor */}
            <section style={styles.healthSection}>
              <div style={styles.sectionHeader}>
                <div style={styles.sectionIcon}>◆</div>
                <h2 style={styles.sectionTitle}>TASK HEALTH MONITOR</h2>
                <div style={styles.sectionLine} />
              </div>

              <div style={styles.tableContainer}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.tableHeader}>TASK IDENTIFIER</th>
                      <th style={styles.tableHeader}>EXECUTION COUNT</th>
                      <th style={styles.tableHeader}>LAST HEARTBEAT</th>
                      <th style={styles.tableHeader}>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(state.tasks).map(([taskName, taskData]) => {
                      const isPrimary = taskName === state.primary;
                      return (
                        <tr key={taskName} style={styles.tableRow}>
                          <td style={styles.tableCell}>
                            <div style={styles.taskNameCell}>
                              <span style={{
                                ...styles.taskRoleIndicator,
                                backgroundColor: isPrimary ? '#00ff88' : '#00b4d8',
                              }} />
                              <span style={styles.taskName}>{taskName}</span>
                              {isPrimary && <span style={styles.taskPrimaryBadge}>PRI</span>}
                              {!isPrimary && <span style={styles.taskSecondaryBadge}>SEC</span>}
                            </div>
                          </td>
                          <td style={styles.tableCell}>
                            <div style={styles.runCountCell}>
                              <span style={styles.runCount}>{taskData.runs.toLocaleString()}</span>
                              <span style={styles.runCountLabel}>RUNS</span>
                            </div>
                          </td>
                          <td style={styles.tableCell}>
                            <div style={styles.timestampCell}>
                              <span style={styles.timestampDate}>{formatDate(taskData.last_seen)}</span>
                              <span style={styles.timestampTime}>{formatTimestamp(taskData.last_seen)}</span>
                            </div>
                          </td>
                          <td style={styles.tableCell}>
                            <div style={{
                              ...styles.healthStatus,
                              backgroundColor: taskData.healthy ? 'rgba(0, 255, 136, 0.1)' : 'rgba(255, 51, 51, 0.1)',
                              borderColor: taskData.healthy ? '#00ff88' : '#ff3333',
                            }}>
                              <div style={{
                                ...styles.healthDot,
                                backgroundColor: taskData.healthy ? '#00ff88' : '#ff3333',
                                boxShadow: taskData.healthy ? '0 0 8px #00ff88' : '0 0 8px #ff3333',
                              }} />
                              <span style={{
                                ...styles.healthText,
                                color: taskData.healthy ? '#00ff88' : '#ff3333',
                              }}>
                                {taskData.healthy ? 'NOMINAL' : 'CRITICAL'}
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Footer Stats */}
            <footer style={styles.footer}>
              <div style={styles.footerItem}>
                <span style={styles.footerLabel}>POLL RATE</span>
                <span style={styles.footerValue}>1 Hz</span>
              </div>
              <div style={styles.footerItem}>
                <span style={styles.footerLabel}>ACTIVE TASKS</span>
                <span style={styles.footerValue}>{Object.keys(state.tasks).length}</span>
              </div>
              <div style={styles.footerItem}>
                <span style={styles.footerLabel}>REDUNDANCY</span>
                <span style={styles.footerValue}>DUAL</span>
              </div>
              <div style={styles.footerItem}>
                <span style={styles.footerLabel}>PROTOCOL</span>
                <span style={styles.footerValue}>FTSS v2.1</span>
              </div>
            </footer>
          </>
        )}
      </main>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes glow {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.6; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }
      `}</style>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    width: '100vw',
    backgroundColor: '#0a0e14',
    color: '#e0e6ed',
    fontFamily: '"JetBrains Mono", "Fira Code", "SF Mono", Consolas, monospace',
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'auto',
    margin: 0,
    padding: 0,
  },
  scanlineOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 0, 0, 0.1) 2px, rgba(0, 0, 0, 0.1) 4px)',
    pointerEvents: 'none',
    zIndex: 1000,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 32px',
    backgroundColor: '#0d1117',
    borderBottom: '1px solid #1e2a38',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
    position: 'relative',
    zIndex: 10,
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    flex: 1,
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  logo: {
    fontSize: '32px',
    color: '#00b4d8',
    textShadow: '0 0 20px rgba(0, 180, 216, 0.5)',
  },
  logoText: {
    display: 'flex',
    flexDirection: 'column',
  },
  logoTitle: {
    fontSize: '18px',
    fontWeight: 700,
    letterSpacing: '4px',
    color: '#ffffff',
  },
  logoSubtitle: {
    fontSize: '10px',
    letterSpacing: '2px',
    color: '#6b7c8f',
    marginTop: '2px',
  },
  headerCenter: {
    position: 'absolute',
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: 1,
  },
  missionBadge: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '8px 24px',
    backgroundColor: 'rgba(0, 180, 216, 0.1)',
    border: '1px solid #00b4d8',
    borderRadius: '4px',
    whiteSpace: 'nowrap',
  },
  missionLabel: {
    fontSize: '9px',
    letterSpacing: '2px',
    color: '#00b4d8',
  },
  missionCode: {
    fontSize: '14px',
    fontWeight: 600,
    letterSpacing: '3px',
    color: '#ffffff',
    marginTop: '2px',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '32px',
    flex: 1,
    justifyContent: 'flex-end',
  },
  statusIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  statusDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  statusText: {
    fontSize: '12px',
    fontWeight: 600,
    letterSpacing: '2px',
  },
  timestamp: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  timestampLabel: {
    fontSize: '9px',
    letterSpacing: '1px',
    color: '#6b7c8f',
  },
  timestampValue: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#00ff88',
    fontVariantNumeric: 'tabular-nums',
  },
  main: {
    padding: '32px',
    maxWidth: '1400px',
    margin: '0 auto',
    width: '100%',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '60vh',
    gap: '24px',
  },
  loadingSpinner: {
    width: '48px',
    height: '48px',
    border: '3px solid #1e2a38',
    borderTopColor: '#00b4d8',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    fontSize: '14px',
    letterSpacing: '4px',
    color: '#6b7c8f',
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '60vh',
    gap: '16px',
  },
  errorIcon: {
    fontSize: '64px',
    color: '#ff3333',
    textShadow: '0 0 30px rgba(255, 51, 51, 0.5)',
  },
  errorText: {
    fontSize: '24px',
    fontWeight: 700,
    letterSpacing: '8px',
    color: '#ff3333',
  },
  errorSubtext: {
    fontSize: '12px',
    letterSpacing: '3px',
    color: '#6b7c8f',
  },
  roleSection: {
    marginBottom: '32px',
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '20px',
  },
  sectionIcon: {
    fontSize: '12px',
    color: '#00b4d8',
  },
  sectionTitle: {
    fontSize: '13px',
    fontWeight: 600,
    letterSpacing: '3px',
    color: '#6b7c8f',
    margin: 0,
  },
  sectionLine: {
    flex: 1,
    height: '1px',
    background: 'linear-gradient(90deg, #1e2a38 0%, transparent 100%)',
  },
  roleGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '24px',
  },
  rolePrimaryCard: {
    position: 'relative',
    padding: '24px',
    backgroundColor: 'rgba(0, 255, 136, 0.03)',
    border: '1px solid #00ff88',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  roleSecondaryCard: {
    position: 'relative',
    padding: '24px',
    backgroundColor: 'rgba(0, 180, 216, 0.03)',
    border: '1px solid #00b4d8',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  roleCardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px',
  },
  roleLabel: {
    fontSize: '11px',
    fontWeight: 600,
    letterSpacing: '3px',
    color: '#6b7c8f',
  },
  roleBadgePrimary: {
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '1px',
    padding: '4px 10px',
    backgroundColor: 'rgba(0, 255, 136, 0.2)',
    color: '#00ff88',
    borderRadius: '4px',
  },
  roleBadgeSecondary: {
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '1px',
    padding: '4px 10px',
    backgroundColor: 'rgba(0, 180, 216, 0.2)',
    color: '#00b4d8',
    borderRadius: '4px',
  },
  roleCardBody: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '16px',
  },
  roleIconPrimary: {
    fontSize: '24px',
    color: '#00ff88',
    textShadow: '0 0 15px #00ff88',
  },
  roleIconSecondary: {
    fontSize: '24px',
    color: '#00b4d8',
    textShadow: '0 0 15px #00b4d8',
  },
  roleValue: {
    fontSize: '22px',
    fontWeight: 700,
    letterSpacing: '2px',
    color: '#ffffff',
  },
  roleCardFooter: {
    paddingTop: '12px',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
  },
  roleFooterText: {
    fontSize: '10px',
    letterSpacing: '2px',
    color: '#4a5568',
  },
  rolePrimaryGlow: {
    position: 'absolute',
    top: '-50%',
    right: '-20%',
    width: '200px',
    height: '200px',
    background: 'radial-gradient(circle, rgba(0, 255, 136, 0.1) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  roleSecondaryGlow: {
    position: 'absolute',
    top: '-50%',
    right: '-20%',
    width: '200px',
    height: '200px',
    background: 'radial-gradient(circle, rgba(0, 180, 216, 0.1) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  healthSection: {
    marginBottom: '32px',
  },
  tableContainer: {
    backgroundColor: '#0d1117',
    border: '1px solid #1e2a38',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeader: {
    padding: '16px 24px',
    fontSize: '11px',
    fontWeight: 600,
    letterSpacing: '2px',
    color: '#6b7c8f',
    textAlign: 'left',
    backgroundColor: '#0a0e14',
    borderBottom: '1px solid #1e2a38',
  },
  tableRow: {
    borderBottom: '1px solid #1e2a38',
  },
  tableCell: {
    padding: '20px 24px',
  },
  taskNameCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  taskRoleIndicator: {
    width: '4px',
    height: '32px',
    borderRadius: '2px',
  },
  taskName: {
    fontSize: '15px',
    fontWeight: 600,
    letterSpacing: '1px',
    color: '#ffffff',
  },
  taskPrimaryBadge: {
    fontSize: '9px',
    fontWeight: 700,
    letterSpacing: '1px',
    padding: '3px 8px',
    backgroundColor: 'rgba(0, 255, 136, 0.15)',
    color: '#00ff88',
    borderRadius: '3px',
    border: '1px solid rgba(0, 255, 136, 0.3)',
  },
  taskSecondaryBadge: {
    fontSize: '9px',
    fontWeight: 700,
    letterSpacing: '1px',
    padding: '3px 8px',
    backgroundColor: 'rgba(0, 180, 216, 0.15)',
    color: '#00b4d8',
    borderRadius: '3px',
    border: '1px solid rgba(0, 180, 216, 0.3)',
  },
  runCountCell: {
    display: 'flex',
    flexDirection: 'column',
  },
  runCount: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#ffffff',
    fontVariantNumeric: 'tabular-nums',
  },
  runCountLabel: {
    fontSize: '9px',
    letterSpacing: '1px',
    color: '#4a5568',
    marginTop: '2px',
  },
  timestampCell: {
    display: 'flex',
    flexDirection: 'column',
  },
  timestampDate: {
    fontSize: '11px',
    letterSpacing: '1px',
    color: '#6b7c8f',
  },
  timestampTime: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#00b4d8',
    fontVariantNumeric: 'tabular-nums',
    marginTop: '2px',
  },
  healthStatus: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    padding: '8px 16px',
    borderRadius: '6px',
    border: '1px solid',
  },
  healthDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    animation: 'pulse 2s infinite',
  },
  healthText: {
    fontSize: '12px',
    fontWeight: 700,
    letterSpacing: '2px',
  },
  footer: {
    display: 'flex',
    justifyContent: 'center',
    gap: '48px',
    padding: '24px',
    backgroundColor: '#0d1117',
    border: '1px solid #1e2a38',
    borderRadius: '8px',
  },
  footerItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
  },
  footerLabel: {
    fontSize: '9px',
    letterSpacing: '2px',
    color: '#4a5568',
  },
  footerValue: {
    fontSize: '14px',
    fontWeight: 600,
    letterSpacing: '1px',
    color: '#00b4d8',
  },
};

export default App;
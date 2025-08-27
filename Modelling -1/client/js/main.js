// Main Application Controller
// Dependencies loaded via CDN: Three.js, Chart.js, Socket.IO, GSAP

// Wait for all libraries to load
function waitForLibraries() {
    return new Promise((resolve) => {
        const checkLibraries = () => {
            if (typeof THREE !== 'undefined' && 
                typeof Chart !== 'undefined' && 
                typeof io !== 'undefined' && 
                typeof gsap !== 'undefined') {
                console.log('✅ All required libraries loaded');
                resolve();
            } else {
                console.log('⏳ Waiting for libraries to load...');
                setTimeout(checkLibraries, 100);
            }
        };
        checkLibraries();
    });
}

// Check if all required classes are available
function checkRequiredClasses() {
    // Check for basic UI classes
    const requiredClasses = [
        'TestClass',
        'UIManager',
        'AlertManager', 
        'ChartManager'
        // 'Scene3D',
        // 'FactoryModels', 
        // 'FactoryAnimations',
        // 'FactorySimulation',
        // 'SocketManager'
    ];
    
    const missingClasses = [];
    
    requiredClasses.forEach(className => {
        if (typeof window[className] === 'undefined') {
            missingClasses.push(className);
            console.error(`❌ ${className} class not found`);
        } else {
            console.log(`✅ ${className} class available`);
        }
    });
    
    if (missingClasses.length > 0) {
        throw new Error(`Missing required classes: ${missingClasses.join(', ')}`);
    }
    
    console.log('✅ All required classes are available');
}

class HydrogenFactoryApp {
    constructor() {
        this.scene3D = null;
        this.factorySimulation = null;
        this.uiManager = null;
        this.alertManager = null;
        this.chartManager = null;
        this.socketManager = null;
        this.isRunning = false;
        this.mainLoop = null;
        this.isInitialized = false;
    }

    async init() {
        try {
            console.log('🚀 Initializing Hydrogen Factory Simulation...');
            
            // Show loading progress
            this.showLoadingProgress('Testing basic functionality...', 20);
            
            // Test TestClass
            if (typeof TestClass !== 'undefined') {
                const testInstance = new TestClass();
                const result = testInstance.test();
                console.log('✅ TestClass test successful:', result);
            } else {
                throw new Error('TestClass not available');
            }
            
            this.showLoadingProgress('Initializing UI components...', 40);
            
            // Initialize UI components
            this.uiManager = new UIManager();
            await this.uiManager.init();
            
            this.alertManager = new AlertManager();
            await this.alertManager.init();
            
            this.chartManager = new ChartManager();
            await this.chartManager.init();
            
            this.showLoadingProgress('Setting up 3D scene...', 60);
            // Initialize 3D scene
            this.scene3D = new Scene3D();
            await this.scene3D.init();

            this.showLoadingProgress('Initializing simulation engine...', 75);
            // Initialize simulation engine
            this.factorySimulation = new FactorySimulation();
            await this.factorySimulation.init();
            this.factorySimulation.setDifficulty('operator');
            
            // Setup event listeners
            this.setupEventListeners();
            
            this.showLoadingProgress('Starting render loop...', 90);
            // Start render/update loop
            this.startMainLoop();

            this.showLoadingProgress('Basic UI ready!', 100);
            
            // Hide loading screen and show app
            setTimeout(() => {
                this.hideLoadingScreen();
                this.showApp();
                this.isInitialized = true;
                console.log('✅ Basic UI Hydrogen Factory Simulation initialized!');
            }, 1000);
            
        } catch (error) {
            console.error('❌ Failed to initialize simulation:', error);
            this.showError('Initialization failed: ' + error.message);
            this.showLoadingProgress('Initialization failed!', 0);
        }
    }

    showLoadingProgress(message, progress) {
        const loadingText = document.querySelector('.loading-text');
        const loadingProgress = document.querySelector('.loading-progress');
        
        if (loadingText) loadingText.textContent = message;
        if (loadingProgress) loadingProgress.style.width = `${progress}%`;
        
        console.log(`Loading: ${message} (${progress}%)`);
    }
    
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
    }
    
    showApp() {
        const app = document.getElementById('app');
        if (app) {
            app.classList.remove('hidden');
        }
    }

    setupEventListeners() {
        // Start/Stop controls
        const startBtn = document.getElementById('startBtn') || document.getElementById('start-btn');
        const stopBtn = document.getElementById('stopBtn') || document.getElementById('stop-btn');
        const emergencyBtn = document.getElementById('emergencyBtn');
        
        if (startBtn) startBtn.addEventListener('click', () => this.startFactory());
        if (stopBtn) stopBtn.addEventListener('click', () => this.stopFactory());
        if (emergencyBtn) emergencyBtn.addEventListener('click', () => this.emergencyStop());
        
        // Camera controls
        const topViewBtn = document.getElementById('topViewBtn') || document.getElementById('top-view');
        const sideViewBtn = document.getElementById('sideViewBtn') || document.getElementById('side-view');
        const isoViewBtn = document.getElementById('isoViewBtn') || document.getElementById('iso-view');
        const resetCamBtn = document.getElementById('reset-camera');
        
        if (topViewBtn) topViewBtn.addEventListener('click', () => this.scene3D.setTopView());
        if (sideViewBtn) sideViewBtn.addEventListener('click', () => this.scene3D.setSideView());
        if (isoViewBtn) isoViewBtn.addEventListener('click', () => this.scene3D.setIsometricView());
        if (resetCamBtn) resetCamBtn.addEventListener('click', () => this.scene3D.resetCamera());
        
        // Tab switching
        const tabButtons = document.querySelectorAll('.tab-button, .tab-btn');
        tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const targetTab = e.target.dataset.tab;
                this.switchTab(targetTab);
                // Camera focus on selected system
                if (this.scene3D && this.scene3D.focusOnSystem) {
                    const map = {
                        water: 'water',
                        electrolysis: 'electrolysis',
                        purification: 'purification',
                        compression: 'compression',
                        storage: 'storage',
                        power: 'power',
                        overview: null
                    };
                    const sys = map[targetTab];
                    if (sys) this.scene3D.focusOnSystem(sys);
                }
            });
        });
        
        // Wire system controls with power guard
        const requirePower = (action) => {
            const powerOn = this.factorySimulation && this.factorySimulation.isPowerOn();
            if (!powerOn) {
                if (this.alertManager) this.alertManager.showAlert('Power must be enabled first', 'warning');
                return false;
            }
            action();
            return true;
        };
        const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', () => { fn(); this.updateMetrics(); }); };
        bind('water-start', () => this.factorySimulation && this.factorySimulation.startWaterSystem());
        bind('water-stop', () => this.factorySimulation && this.factorySimulation.stopWaterSystem());
        bind('water-maintenance', () => this.factorySimulation && this.factorySimulation.setWaterMaintenanceMode());
        bind('electrolysis-start', () => this.factorySimulation && this.factorySimulation.startElectrolysis());
        bind('electrolysis-stop', () => this.factorySimulation && this.factorySimulation.stopElectrolysis());
        bind('electrolysis-ramp', () => this.factorySimulation && this.factorySimulation.rampUpElectrolysis());
        bind('purification-start', () => this.factorySimulation && requirePower(() => this.factorySimulation.startPurification()));
        bind('purification-stop', () => this.factorySimulation && this.factorySimulation.purificationSystem && this.factorySimulation.purificationSystem.shutdown());
        bind('compression-start', () => this.factorySimulation && requirePower(() => this.factorySimulation.startCompression()));
        bind('compression-stop', () => this.factorySimulation && this.factorySimulation.compressionSystem && this.factorySimulation.compressionSystem.shutdown());
        bind('storage-start', () => this.factorySimulation && requirePower(() => this.factorySimulation.startStorage()));
        bind('storage-stop', () => this.factorySimulation && this.factorySimulation.storageSystem && this.factorySimulation.storageSystem.shutdown());
        bind('power-start', () => this.factorySimulation && this.factorySimulation.powerSystem && this.factorySimulation.powerSystem.startup());
        bind('power-stop', () => this.factorySimulation && this.factorySimulation.powerSystem && this.factorySimulation.powerSystem.shutdown());

        // Power units input (optional UI element with id 'power-units')
        const powerUnitsInput = document.getElementById('power-units');
        if (powerUnitsInput) {
            powerUnitsInput.addEventListener('input', (e) => {
                const n = parseInt(e.target.value, 10);
                if (this.factorySimulation && Number.isFinite(n)) {
                    this.factorySimulation.setPowerUnits(n);
                    this.updateMetrics();
                }
            });
        }

        // Electrolysis control sliders
        const targetTemperatureSlider = document.getElementById('target-temperature');
        if (targetTemperatureSlider) {
            targetTemperatureSlider.addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                if (this.factorySimulation && this.factorySimulation.electrolysisSystem && Number.isFinite(value)) {
                    this.factorySimulation.electrolysisSystem.setTargetTemperature(value);
                    // Update display
                    const display = document.getElementById('target-temperature-display');
                    if (display) display.textContent = value + '°C';
                }
            });
        }

        const targetPressureSlider = document.getElementById('target-pressure');
        if (targetPressureSlider) {
            targetPressureSlider.addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                if (this.factorySimulation && this.factorySimulation.electrolysisSystem && Number.isFinite(value)) {
                    this.factorySimulation.electrolysisSystem.setTargetPressure(value);
                    // Update display
                    const display = document.getElementById('target-pressure-display');
                    if (display) display.textContent = value + ' bar';
                }
            });
        }

        const targetVoltageSlider = document.getElementById('target-voltage');
        if (targetVoltageSlider) {
            targetVoltageSlider.addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                if (this.factorySimulation && this.factorySimulation.electrolysisSystem && Number.isFinite(value)) {
                    this.factorySimulation.electrolysisSystem.setTargetVoltage(value);
                    // Update display
                    const display = document.getElementById('target-voltage-display');
                    if (display) display.textContent = value + 'V';
                }
            });
        }

        const targetCurrentSlider = document.getElementById('target-current');
        if (targetCurrentSlider) {
            targetCurrentSlider.addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                if (this.factorySimulation && this.factorySimulation.electrolysisSystem && Number.isFinite(value)) {
                    this.factorySimulation.electrolysisSystem.setTargetCurrent(value);
                    // Update display
                    const display = document.getElementById('target-current-display');
                    if (display) display.textContent = value + 'A';
                }
            });
        }

        // React to simulation power-required events
        if (this.factorySimulation) {
            this.factorySimulation.addEventListener('power_required', () => {
                if (this.alertManager) this.alertManager.showAlert('Power must be enabled first', 'warning');
            });
        }

        // Settings
        const settingsBtn = document.getElementById('settingsBtn') || document.getElementById('settings-btn');
        const settingsModal = document.getElementById('settingsModal') || document.getElementById('settings-modal');
        const closeSettingsBtn = document.getElementById('settings-close');
        
        const showModal = () => {
            if (!settingsModal) return;
            settingsModal.classList.remove('hidden');
            settingsModal.classList.add('show');
        };
        const hideModal = () => {
            if (!settingsModal) return;
            settingsModal.classList.remove('show');
            // keep hidden class consistent after transition
            setTimeout(() => settingsModal.classList.add('hidden'), 150);
        };
        if (settingsBtn) settingsBtn.addEventListener('click', showModal);
        if (closeSettingsBtn) closeSettingsBtn.addEventListener('click', hideModal);
        if (settingsModal) {
            settingsModal.addEventListener('click', (e) => {
                if (e.target === settingsModal) hideModal();
            });
        }
    }

    async startFactory() {
        try {
            this.isRunning = true;
            const startBtn = document.getElementById('startBtn') || document.getElementById('start-btn');
            const stopBtn = document.getElementById('stopBtn') || document.getElementById('stop-btn');
            
            if (startBtn) startBtn.disabled = true;
            if (stopBtn) stopBtn.disabled = false;
            
            // Start simulation
            await this.factorySimulation.startFactory();
            
            // Update UI
            this.updateMetrics();
            this.updateCharts();
            
            // Show success message
            this.alertManager.showAlert('Factory started successfully!', 'success');
            
        } catch (error) {
            console.error('Failed to start factory:', error);
            this.alertManager.showAlert('Failed to start factory: ' + error.message, 'error');
        }
    }

    async stopFactory() {
        try {
            this.isRunning = false;
            const startBtn = document.getElementById('startBtn') || document.getElementById('start-btn');
            const stopBtn = document.getElementById('stopBtn') || document.getElementById('stop-btn');
            
            if (startBtn) startBtn.disabled = false;
            if (stopBtn) stopBtn.disabled = true;
            
            // Stop simulation
            await this.factorySimulation.emergencyStop();
            
            // Update UI
            this.updateMetrics();
            this.updateCharts();
            
            // Show success message
            this.alertManager.showAlert('Factory stopped successfully!', 'success');
            
        } catch (error) {
            console.error('Failed to stop factory:', error);
            this.alertManager.showAlert('Failed to stop factory: ' + error.message, 'error');
        }
    }

    async emergencyStop() {
        try {
            this.isRunning = false;
            const startBtn = document.getElementById('startBtn') || document.getElementById('start-btn');
            const stopBtn = document.getElementById('stopBtn') || document.getElementById('stop-btn');
            
            if (startBtn) startBtn.disabled = false;
            if (stopBtn) stopBtn.disabled = true;
            
            // Emergency stop simulation
            await this.factorySimulation.emergencyStop();
            
            // Update UI
            this.updateMetrics();
            this.updateCharts();
            
            // Show emergency message
            this.alertManager.showAlert('EMERGENCY STOP ACTIVATED!', 'error');
            
        } catch (error) {
            console.error('Emergency stop failed:', error);
            this.alertManager.showAlert('Emergency stop failed: ' + error.message, 'error');
        }
    }

    switchTab(tabName) {
        // Hide all tab content
        const tabContents = document.querySelectorAll('.tab-content');
        tabContents.forEach(content => content.style.display = 'none');
        
        // Remove active class from all tab buttons
        const tabButtons = document.querySelectorAll('.tab-button, .tab-btn');
        tabButtons.forEach(button => button.classList.remove('active'));
        
        // Show selected tab content
        const selectedTab = document.getElementById(tabName + 'Tab') || document.getElementById(tabName + '-tab');
        if (selectedTab) selectedTab.style.display = 'block';
        
        // Add active class to selected tab button
        const selectedButton = document.querySelector(`[data-tab="${tabName}"]`);
        if (selectedButton) selectedButton.classList.add('active');
    }

    updateMetrics() {
        if (!this.factorySimulation) return;
        
        const metrics = this.factorySimulation.getCurrentMetrics();
        
        // Update production metrics
        const productionRate = document.getElementById('productionRate') || document.getElementById('production-rate');
        if (productionRate) productionRate.textContent = metrics.productionRate.toFixed(2) + ' kg/h';
        
        const efficiency = document.getElementById('efficiency') || document.getElementById('system-efficiency');
        if (efficiency) efficiency.textContent = metrics.efficiency.toFixed(1) + '%';
        
        const uptime = document.getElementById('uptime');
        if (uptime) uptime.textContent = metrics.uptime.toFixed(1) + '%';
        
        // Update system status
        this.updateSystemStatus();

        // Update power panel
        const powerKw = document.getElementById('power-total-kw');
        if (powerKw) {
            // Always show the actual power based on units
            const powerSystem = this.factorySimulation && this.factorySimulation.powerSystem;
            if (powerSystem) {
                const units = powerSystem.getUnitsRunning();
                const powerPerUnit = 300; // kW per unit
                const totalPower = units * powerPerUnit;
                powerKw.textContent = totalPower.toFixed(0) + ' kW';
                console.log(`⚡ Displaying power: ${units} units × ${powerPerUnit} kW = ${totalPower} kW`);
            } else {
                powerKw.textContent = '0 kW';
            }
        }
        const unitsAvailEl = document.getElementById('power-units-available');
        if (unitsAvailEl && this.factorySimulation && this.factorySimulation.powerSystem) {
            unitsAvailEl.textContent = this.factorySimulation.powerSystem.getUnitsAvailable();
        }
        const unitsInput = document.getElementById('power-units');
        if (unitsInput && this.factorySimulation && this.factorySimulation.powerSystem) {
            // Keep input in sync if changed elsewhere
            const currentUnits = this.factorySimulation.powerSystem.getUnitsRunning();
            if (Number.isFinite(currentUnits) && unitsInput !== document.activeElement) {
                unitsInput.value = String(currentUnits);
            }
        }
        
        // Update water metrics
        const rawWaterTds = document.getElementById('raw-water-tds');
        if (rawWaterTds) rawWaterTds.textContent = metrics.water.rawTds.toFixed(1) + ' ppm';
        
        const processWaterTds = document.getElementById('process-water-tds');
        if (processWaterTds) processWaterTds.textContent = metrics.water.processTds.toFixed(2) + ' ppm';
        
        const waterResistivity = document.getElementById('water-resistivity');
        if (waterResistivity) waterResistivity.textContent = metrics.water.resistivity.toFixed(1) + ' MΩ·cm';
        
        const waterFlowRate = document.getElementById('water-flow-rate');
        if (waterFlowRate) waterFlowRate.textContent = metrics.waterConsumption.toFixed(0) + ' L/hr';
        
        // Update water treatment level
        const waterTreatmentLevel = document.getElementById('water-treatment-level');
        if (waterTreatmentLevel) {
            const currentLevel = this.factorySimulation.getWaterTreatmentLevel();
            if (waterTreatmentLevel !== document.activeElement) {
                waterTreatmentLevel.value = currentLevel.toFixed(2);
            }
        }
        
        // Update water treatment display
        const waterTreatmentDisplay = document.getElementById('water-treatment-display');
        if (waterTreatmentDisplay) {
            const currentLevel = this.factorySimulation.getWaterTreatmentLevel();
            const percentage = (currentLevel * 100).toFixed(0);
            waterTreatmentDisplay.textContent = `${percentage}% Treatment`;
        }
        
        // Update required power units for water
        const waterPowerUnits = document.getElementById('water-power-units');
        if (waterPowerUnits && this.factorySimulation && this.factorySimulation.waterSystem) {
            const required = this.factorySimulation.waterSystem.getRequiredPowerUnits();
            waterPowerUnits.textContent = `${required} units required`;
        }
        
        // Update flow impact display
        const flowImpact = document.getElementById('flow-impact');
        if (flowImpact && this.factorySimulation && this.factorySimulation.waterSystem) {
            const currentLevel = this.factorySimulation.getWaterTreatmentLevel();
            const impact = -(currentLevel * 30).toFixed(0);
            flowImpact.textContent = `${impact}%`;
        }
        
        // Update electrolysis metrics
        const electrolysisStatus = document.getElementById('electrolysisStatus');
        if (electrolysisStatus) electrolysisStatus.textContent = metrics.electrolysis.status || 'offline';
        
        // System information
        const powerUnitsUsed = document.getElementById('power-units-used');
        if (powerUnitsUsed) powerUnitsUsed.textContent = metrics.electrolysis.powerUnitsUsed || 0;
        
        const waterQualityTds = document.getElementById('water-quality-tds');
        if (waterQualityTds) waterQualityTds.textContent = (metrics.electrolysis.waterQuality?.tds || 0).toFixed(2) + ' ppm';
        
        const waterQualityResistivity = document.getElementById('water-quality-resistivity');
        if (waterQualityResistivity) waterQualityResistivity.textContent = (metrics.electrolysis.waterQuality?.resistivity || 0).toFixed(1) + ' MΩ·cm';
        
        const operationalHours = document.getElementById('operational-hours');
        if (operationalHours) operationalHours.textContent = (metrics.electrolysis.operationalHours || 0).toFixed(1) + ' hrs';
        
        // Core operational metrics
        const stackVoltage = document.getElementById('stack-voltage');
        if (stackVoltage) stackVoltage.textContent = metrics.electrolysis.voltage.toFixed(0) + ' V';
        
        const stackCurrent = document.getElementById('stack-current');
        if (stackCurrent) stackCurrent.textContent = metrics.electrolysis.current.toFixed(0) + ' A';
        
        const stackTemperature = document.getElementById('stack-temperature');
        if (stackTemperature) stackTemperature.textContent = metrics.electrolysis.temperature.toFixed(1) + ' °C';
        
        const stackPressure = document.getElementById('stack-pressure');
        if (stackPressure) stackPressure.textContent = (metrics.electrolysis.pressure || 1).toFixed(1) + ' bar';
        
        // Production metrics
        const hydrogenProductionRate = document.getElementById('hydrogen-production-rate');
        if (hydrogenProductionRate) hydrogenProductionRate.textContent = metrics.electrolysis.hydrogenProductionRate.toFixed(1) + ' Nm³/hr';
        
        const oxygenProductionRate = document.getElementById('oxygen-production-rate');
        if (oxygenProductionRate) oxygenProductionRate.textContent = metrics.electrolysis.oxygenProductionRate.toFixed(1) + ' Nm³/hr';
        
        const electrolysisPowerInput = document.getElementById('electrolysis-power-input');
        if (electrolysisPowerInput) electrolysisPowerInput.textContent = metrics.electrolysis.powerInput.toFixed(1) + ' kW';
        
        const energyCost = document.getElementById('energy-cost');
        if (energyCost) energyCost.textContent = metrics.electrolysis.energyCost.toFixed(2) + ' kWh/Nm³ H₂';
        
        // Performance analysis metrics
        const overallEfficiency = document.getElementById('overall-efficiency');
        if (overallEfficiency) overallEfficiency.textContent = metrics.electrolysis.overallEfficiency.toFixed(1) + '%';
        
        const thermalEfficiency = document.getElementById('thermal-efficiency');
        if (thermalEfficiency) thermalEfficiency.textContent = metrics.electrolysis.thermalEfficiency.toFixed(1) + '%';
        
        const electricalEfficiency = document.getElementById('electrical-efficiency');
        if (electricalEfficiency) electricalEfficiency.textContent = metrics.electrolysis.electricalEfficiency.toFixed(1) + '%';
        
        const performanceScore = document.getElementById('performance-score');
        if (performanceScore) performanceScore.textContent = metrics.electrolysis.performanceScore.toFixed(1);
        
        // Cumulative metrics
        const totalHydrogenProduced = document.getElementById('total-hydrogen-produced');
        if (totalHydrogenProduced) totalHydrogenProduced.textContent = metrics.electrolysis.totalHydrogenProduced.toFixed(1) + ' Nm³';
        
        const totalEnergyConsumed = document.getElementById('total-energy-consumed');
        if (totalEnergyConsumed) totalEnergyConsumed.textContent = metrics.electrolysis.totalEnergyConsumed.toFixed(1) + ' kWh';
    }

    updateCharts() {
        if (this.chartManager) {
            this.chartManager.updateCharts();
        }
    }

    updateSystemStatus() {
        if (!this.factorySimulation) return;
        
        const systems = ['water', 'electrolysis', 'purification', 'compression', 'storage', 'power'];
        
        systems.forEach(systemName => {
            const statusElement = document.getElementById(systemName + 'Status');
            if (statusElement) {
                const status = this.factorySimulation.getSystemStatus(systemName);
                statusElement.textContent = status;
                statusElement.className = 'status ' + status;
            }
        });
    }

    startMainLoop() {
        // UI metrics loop
        this.mainLoop = setInterval(() => {
            if (this.isRunning) {
                this.updateMetrics();
                this.updateCharts();
            }
        }, 1000);

        // 3D render + simulation loop
        let lastTime = performance.now();
        const loop = (now) => {
            const delta = now - lastTime;
            lastTime = now;

            if (this.scene3D) {
                this.scene3D.update(delta);
                this.scene3D.render();
            }

            if (this.factorySimulation) {
                this.factorySimulation.update(delta);
            }

            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }

    showError(message) {
        if (this.alertManager) {
            this.alertManager.showAlert(message, 'error');
        } else {
            alert('Error: ' + message);
        }
    }

    destroy() {
        if (this.mainLoop) {
            clearInterval(this.mainLoop);
        }
        
        if (this.scene3D) this.scene3D.destroy();
        if (this.factorySimulation) this.factorySimulation.destroy();
        if (this.uiManager) this.uiManager.destroy();
        if (this.alertManager) this.alertManager.destroy();
        if (this.chartManager) this.chartManager.destroy();
        if (this.socketManager) this.socketManager.disconnect();
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 DOM loaded, initializing Hydrogen Factory App...');
    
    try {
        await waitForLibraries(); // Wait for all libraries to load
        console.log('🚀 Libraries loaded, checking classes...');
        
        // Check if all required classes are available
        checkRequiredClasses();
        console.log('🚀 All classes available, creating app...');
        
        window.hydrogenApp = new HydrogenFactoryApp();
        console.log('🚀 App created, initializing...');
        
        await window.hydrogenApp.init();
        console.log('�� App initialization complete!');
        
    } catch (error) {
        console.error('❌ Failed to initialize app:', error);
        
        // Show error in loading screen
        const loadingText = document.querySelector('.loading-text');
        if (loadingText) {
            loadingText.textContent = 'Initialization failed: ' + error.message;
            loadingText.style.color = '#ff4444';
        }
        
        // Show alert
        setTimeout(() => {
            alert('Failed to initialize Hydrogen Factory Simulation:\n\n' + error.message + '\n\nPlease refresh the page and try again.');
        }, 1000);
    }
});

// Compression System
// Dependencies loaded via CDN: Math.js

class CompressionSystem {
    constructor() {
        this.isInitialized = false;
        this.status = 'offline';
        this.outputSystem = null;
        this.inputSystem = null;
        
        // System dependencies
        this.powerSystem = null;
        
        // Real-time control parameters
        this.targetOutputPressure = 350; // bar (compression target)
        this.targetTemperature = 40; // °C (compression heating)
        
        // Current operational parameters
        this.inputPressure = 25; // bar (from purification)
        this.outputPressure = 350; // bar (to storage)
        this.temperature = 20; // °C
        
        // Real-time calculated metrics
        this.inputHydrogenRate = 0; // Nm³/hr (from purification)
        this.outputHydrogenRate = 0; // Nm³/hr (compressed)
        this.compressionRatio = 14; // 350/25 = 14:1 compression ratio
        this.powerConsumption = 0; // kW
        this.compressionEfficiency = 85; // % (mechanical efficiency)
        
        // Performance metrics
        this.operationalHours = 0; // hours
        this.totalHydrogenCompressed = 0; // Nm³
        this.totalEnergyConsumed = 0; // kWh
        this.compressorStages = 3; // number of compression stages
        
        // Real-time monitoring
        this.lastUpdateTime = Date.now();
    }
    
    async init() {
        this.isInitialized = true;
        this.status = 'offline';
        this.lastUpdateTime = Date.now();
    }
    
    setInputSystem(system) {
        this.inputSystem = system;
    }
    
    setOutputSystem(system) {
        this.outputSystem = system;
    }
    
    setPowerSystem(powerSystem) {
        this.powerSystem = powerSystem;
    }
    
    startup() {
        console.log('⚡ Starting compression system...');
        
        if (!this._checkDependencies()) {
            console.log('⚠️ Cannot start compression: dependencies not met');
            return false;
        }
        
        this.status = 'starting';
        console.log('⚡ Compression system starting...');
        
        setTimeout(() => {
            this.status = 'running';
            console.log('⚡ Compression system is now running');
            this._calculateOperationalParameters();
        }, 3000);
        
        return true;
    }
    
    shutdown() {
        this.status = 'stopping';
        setTimeout(() => {
            this.status = 'offline';
            this._resetMetrics();
        }, 2000);
    }
    
    emergencyStop() {
        this.status = 'emergency_stop';
        this._resetMetrics();
    }
    
    getStatus() {
        return this.status;
    }
    
    getOutputRate() {
        return this.outputHydrogenRate;
    }
    
    getOutputPressure() {
        return this.outputPressure;
    }
    
    getCompressionRatio() {
        return this.compressionRatio;
    }
    
    getPowerConsumption() {
        return this.powerConsumption;
    }
    
    getCompressionEfficiency() {
        return this.compressionEfficiency;
    }
    
    getOperationalHours() {
        return this.operationalHours;
    }
    
    getTotalHydrogenCompressed() {
        return this.totalHydrogenCompressed;
    }
    
    getTotalEnergyConsumed() {
        return this.totalEnergyConsumed;
    }
    
    // Dependency checks
    _checkDependencies() {
        const inputOk = this.inputSystem && this.inputSystem.getStatus() === 'running';
        const powerOk = this.powerSystem && this.powerSystem.getStatus() === 'running';
        
        if (!inputOk) {
            console.log('⚠️ Compression requires input system (purification) to be running');
            return false;
        }
        
        if (!powerOk) {
            console.log('⚠️ Compression requires power system to be running');
            return false;
        }
        
        return true;
    }
    
    // Calculate operational parameters based on input system
    _calculateOperationalParameters() {
        if (!this.inputSystem) return;
        
        // Get hydrogen input from purification system
        this.inputHydrogenRate = this.inputSystem.getOutputRate();
        
        // Calculate output hydrogen rate (account for compression efficiency)
        this.outputHydrogenRate = this.inputHydrogenRate * (this.compressionEfficiency / 100);
        
        // Calculate power consumption for compression
        // Power = Flow rate × Pressure difference × Efficiency factor
        const pressureDiff = this.outputPressure - this.inputPressure; // bar
        const powerPerUnit = (pressureDiff * 0.1) / (this.compressionEfficiency / 100); // kW per Nm³/hr
        this.powerConsumption = this.inputHydrogenRate * powerPerUnit;
        
        // Update pressure and temperature
        this.inputPressure = this.inputSystem.getStatus() === 'running' ? 25 : 1;
        this.outputPressure = this.targetOutputPressure;
        this.temperature = this.targetTemperature;
        
        console.log(`⚡ Compression: Input=${this.inputHydrogenRate.toFixed(1)} Nm³/hr, Output=${this.outputHydrogenRate.toFixed(1)} Nm³/hr, Pressure=${this.outputPressure} bar, Power=${this.powerConsumption.toFixed(1)} kW`);
        
        // Update totals
        const deltaTime = (Date.now() - this.lastUpdateTime) / 3600000; // Convert to hours
        if (this.status === 'running') {
            this.operationalHours += deltaTime;
            this.totalHydrogenCompressed += this.inputHydrogenRate * deltaTime;
            this.totalEnergyConsumed += this.powerConsumption * deltaTime;
        }
        this.lastUpdateTime = Date.now();
    }
    
    // Reset all metrics to zero
    _resetMetrics() {
        this.inputPressure = 1;
        this.outputPressure = 1;
        this.temperature = 20;
        this.inputHydrogenRate = 0;
        this.outputHydrogenRate = 0;
        this.powerConsumption = 0;
    }
    
    update(deltaTime) {
        if (this.status === 'running') {
            // Check dependencies first
            if (!this._checkDependencies()) {
                this.status = 'error';
                this._resetMetrics();
                return;
            }
            
            // Update temperature with realistic variations (compression heating)
            const tempDiff = this.targetTemperature - this.temperature;
            this.temperature += tempDiff * 0.01 + (Math.random() - 0.5) * 2;
            this.temperature = Math.max(35, Math.min(45, this.temperature));
            
            // Update output pressure with realistic variations
            const pressureDiff = this.targetOutputPressure - this.outputPressure;
            this.outputPressure += pressureDiff * 0.005 + (Math.random() - 0.5) * 5;
            this.outputPressure = Math.max(300, Math.min(400, this.outputPressure));
            
            // Recalculate operational parameters
            this._calculateOperationalParameters();
        }
    }
    
    destroy() {
        this.isInitialized = false;
        this.status = 'offline';
    }
}

// Make globally accessible
window.CompressionSystem = CompressionSystem;
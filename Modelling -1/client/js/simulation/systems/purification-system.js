// Gas Purification System
// Dependencies loaded via CDN: Math.js

class PurificationSystem {
    constructor() {
        this.isInitialized = false;
        this.status = 'offline';
        this.outputSystem = null;
        this.inputSystem = null;
        
        // System dependencies
        this.powerSystem = null;
        
        // Real-time control parameters
        this.targetPressure = 25; // bar (slightly lower than electrolysis output)
        this.targetTemperature = 25; // °C
        
        // Current operational parameters
        this.pressure = 1; // bar
        this.temperature = 20; // °C
        
        // Real-time calculated metrics
        this.inputHydrogenRate = 0; // Nm³/hr (from electrolysis)
        this.outputHydrogenRate = 0; // Nm³/hr (clean hydrogen)
        this.purificationEfficiency = 99.5; // % (removes 99.5% of impurities)
        this.powerConsumption = 0; // kW
        this.waterRemovalRate = 0; // L/hr (condensed water)
        
        // Performance metrics
        this.operationalHours = 0; // hours
        this.totalHydrogenProcessed = 0; // Nm³
        this.totalWaterRemoved = 0; // L
        this.totalEnergyConsumed = 0; // kWh
        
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
        console.log('🧪 Starting purification system...');
        
        if (!this._checkDependencies()) {
            console.log('⚠️ Cannot start purification: dependencies not met');
            return false;
        }
        
        this.status = 'starting';
        console.log('🧪 Purification system starting...');
        
        setTimeout(() => {
            this.status = 'running';
            console.log('🧪 Purification system is now running');
            this._calculateOperationalParameters();
        }, 2000);
        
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
    
    getPurificationEfficiency() {
        return this.purificationEfficiency;
    }
    
    getPowerConsumption() {
        return this.powerConsumption;
    }
    
    getWaterRemovalRate() {
        return this.waterRemovalRate;
    }
    
    getOperationalHours() {
        return this.operationalHours;
    }
    
    getTotalHydrogenProcessed() {
        return this.totalHydrogenProcessed;
    }
    
    getTotalWaterRemoved() {
        return this.totalWaterRemoved;
    }
    
    // Dependency checks
    _checkDependencies() {
        const inputOk = this.inputSystem && this.inputSystem.getStatus() === 'running';
        const powerOk = this.powerSystem && this.powerSystem.getStatus() === 'running';
        
        if (!inputOk) {
            console.log('⚠️ Purification requires input system (electrolysis) to be running');
            return false;
        }
        
        if (!powerOk) {
            console.log('⚠️ Purification requires power system to be running');
            return false;
        }
        
        return true;
    }
    
    // Calculate operational parameters based on input system
    _calculateOperationalParameters() {
        if (!this.inputSystem) return;
        
        // Get hydrogen input from electrolysis system
        this.inputHydrogenRate = this.inputSystem.getProductionRate();
        
        // Calculate output hydrogen rate (apply purification efficiency)
        this.outputHydrogenRate = this.inputHydrogenRate * (this.purificationEfficiency / 100);
        
        // Calculate water removal (condensation from gas stream)
        this.waterRemovalRate = this.inputHydrogenRate * 0.1; // Assume 10% water content in raw hydrogen
        
        // Calculate power consumption (pumps, heaters, coolers)
        this.powerConsumption = this.inputHydrogenRate * 0.5; // 0.5 kW per Nm³/hr processed
        
        // Update pressure and temperature
        this.pressure = this.targetPressure;
        this.temperature = this.targetTemperature;
        
        console.log(`🧪 Purification: Input=${this.inputHydrogenRate.toFixed(1)} Nm³/hr, Output=${this.outputHydrogenRate.toFixed(1)} Nm³/hr, Efficiency=${this.purificationEfficiency}%`);
        
        // Update totals
        const deltaTime = (Date.now() - this.lastUpdateTime) / 3600000; // Convert to hours
        if (this.status === 'running') {
            this.operationalHours += deltaTime;
            this.totalHydrogenProcessed += this.inputHydrogenRate * deltaTime;
            this.totalWaterRemoved += this.waterRemovalRate * deltaTime;
            this.totalEnergyConsumed += this.powerConsumption * deltaTime;
        }
        this.lastUpdateTime = Date.now();
    }
    
    // Reset all metrics to zero
    _resetMetrics() {
        this.pressure = 1;
        this.temperature = 20;
        this.inputHydrogenRate = 0;
        this.outputHydrogenRate = 0;
        this.powerConsumption = 0;
        this.waterRemovalRate = 0;
    }
    
    update(deltaTime) {
        if (this.status === 'running') {
            // Check dependencies first
            if (!this._checkDependencies()) {
                this.status = 'error';
                this._resetMetrics();
                return;
            }
            
            // Update temperature with realistic variations
            const tempDiff = this.targetTemperature - this.temperature;
            this.temperature += tempDiff * 0.01 + (Math.random() - 0.5) * 1;
            this.temperature = Math.max(20, Math.min(30, this.temperature));
            
            // Update pressure with realistic variations
            const pressureDiff = this.targetPressure - this.pressure;
            this.pressure += pressureDiff * 0.005 + (Math.random() - 0.5) * 0.2;
            this.pressure = Math.max(20, Math.min(30, this.pressure));
            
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
window.PurificationSystem = PurificationSystem;
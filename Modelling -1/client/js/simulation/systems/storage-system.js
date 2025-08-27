// Storage System
// Dependencies loaded via CDN: Math.js

class StorageSystem {
    constructor() {
        this.isInitialized = false;
        this.status = 'offline';
        this.outputSystem = null;
        this.inputSystem = null;
        
        // System dependencies
        this.powerSystem = null;
        
        // Storage configuration
        this.maxCapacity = 10000; // Nm³ (total storage capacity)
        this.tankCount = 10; // number of storage tanks
        this.tankCapacity = 1000; // Nm³ per tank
        this.storagePressure = 350; // bar (operating pressure)
        
        // Current operational parameters
        this.currentInventory = 0; // Nm³ (current stored hydrogen)
        this.fillLevel = 0; // % (percentage of capacity filled)
        this.temperature = 25; // °C (storage temperature)
        
        // Real-time calculated metrics
        this.inputHydrogenRate = 0; // Nm³/hr (from compression)
        this.outputHydrogenRate = 0; // Nm³/hr (to consumers, if any)
        this.netStorageRate = 0; // Nm³/hr (net storage rate)
        this.powerConsumption = 0; // kW (cooling, monitoring)
        
        // Performance metrics
        this.operationalHours = 0; // hours
        this.totalHydrogenStored = 0; // Nm³
        this.totalHydrogenWithdrawn = 0; // Nm³
        this.totalEnergyConsumed = 0; // kWh
        
        // Tank status tracking
        this.tankStatus = []; // Array of tank status objects
        this.activeTanks = 0; // number of tanks currently in use
        
        // Real-time monitoring
        this.lastUpdateTime = Date.now();
    }
    
    async init() {
        this.isInitialized = true;
        this.status = 'offline';
        this.lastUpdateTime = Date.now();
        
        // Initialize tank status
        this.tankStatus = [];
        for (let i = 0; i < this.tankCount; i++) {
            this.tankStatus.push({
                id: i + 1,
                capacity: this.tankCapacity,
                currentLevel: 0,
                fillLevel: 0,
                status: 'empty',
                temperature: 25,
                pressure: 1
            });
        }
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
        console.log('🛢️ Starting storage system...');
        
        if (!this._checkDependencies()) {
            console.log('⚠️ Cannot start storage: dependencies not met');
            return false;
        }
        
        this.status = 'starting';
        console.log('🛢️ Storage system starting...');
        
        setTimeout(() => {
            this.status = 'running';
            console.log('🛢️ Storage system is now running');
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
    
    getCurrentInventory() {
        return this.currentInventory;
    }
    
    getFillLevel() {
        return this.fillLevel;
    }
    
    getMaxCapacity() {
        return this.maxCapacity;
    }
    
    getInputRate() {
        return this.inputHydrogenRate;
    }
    
    getNetStorageRate() {
        return this.netStorageRate;
    }
    
    getPowerConsumption() {
        return this.powerConsumption;
    }
    
    getOperationalHours() {
        return this.operationalHours;
    }
    
    getTotalHydrogenStored() {
        return this.totalHydrogenStored;
    }
    
    getTotalHydrogenWithdrawn() {
        return this.totalHydrogenWithdrawn;
    }
    
    getTankStatus() {
        return this.tankStatus;
    }
    
    getActiveTanks() {
        return this.activeTanks;
    }
    
    // Dependency checks
    _checkDependencies() {
        const inputOk = this.inputSystem && this.inputSystem.getStatus() === 'running';
        const powerOk = this.powerSystem && this.powerSystem.getStatus() === 'running';
        
        if (!inputOk) {
            console.log('⚠️ Storage requires input system (compression) to be running');
            return false;
        }
        
        if (!powerOk) {
            console.log('⚠️ Storage requires power system to be running');
            return false;
        }
        
        return true;
    }
    
    // Calculate operational parameters based on input system
    _calculateOperationalParameters() {
        if (!this.inputSystem) return;
        
        // Get hydrogen input from compression system
        this.inputHydrogenRate = this.inputSystem.getOutputRate();
        
        // Calculate net storage rate (input - output)
        this.netStorageRate = this.inputHydrogenRate - this.outputHydrogenRate;
        
        // Update inventory (only if we have capacity)
        if (this.currentInventory < this.maxCapacity && this.netStorageRate > 0) {
            const deltaTime = (Date.now() - this.lastUpdateTime) / 3600000; // Convert to hours
            const storageAmount = this.netStorageRate * deltaTime;
            
            // Check if we have capacity for this amount
            if (this.currentInventory + storageAmount <= this.maxCapacity) {
                this.currentInventory += storageAmount;
                this.totalHydrogenStored += storageAmount;
            } else {
                // Fill to capacity
                const remainingCapacity = this.maxCapacity - this.currentInventory;
                this.currentInventory = this.maxCapacity;
                this.totalHydrogenStored += remainingCapacity;
            }
        }
        
        // Calculate fill level
        this.fillLevel = (this.currentInventory / this.maxCapacity) * 100;
        
        // Update tank status
        this._updateTankStatus();
        
        // Calculate power consumption (cooling, monitoring, safety systems)
        this.powerConsumption = 5 + (this.currentInventory / 1000) * 0.5; // Base 5 kW + 0.5 kW per 1000 Nm³
        
        // Update temperature with realistic variations
        this.temperature = 25 + (Math.random() - 0.5) * 2;
        this.temperature = Math.max(20, Math.min(30, this.temperature));
        
        console.log(`🛢️ Storage: Input=${this.inputHydrogenRate.toFixed(1)} Nm³/hr, Inventory=${this.currentInventory.toFixed(1)} Nm³, Fill=${this.fillLevel.toFixed(1)}%, Tanks=${this.activeTanks}/${this.tankCount}`);
        
        // Update totals
        const deltaTime = (Date.now() - this.lastUpdateTime) / 3600000; // Convert to hours
        if (this.status === 'running') {
            this.operationalHours += deltaTime;
            this.totalEnergyConsumed += this.powerConsumption * deltaTime;
        }
        this.lastUpdateTime = Date.now();
    }
    
    // Update individual tank status
    _updateTankStatus() {
        const hydrogenPerTank = this.currentInventory / this.tankCount;
        this.activeTanks = 0;
        
        for (let i = 0; i < this.tankCount; i++) {
            const tank = this.tankStatus[i];
            tank.currentLevel = hydrogenPerTank;
            tank.fillLevel = (tank.currentLevel / tank.capacity) * 100;
            tank.pressure = this.storagePressure;
            tank.temperature = this.temperature;
            
            if (tank.fillLevel > 0) {
                tank.status = tank.fillLevel >= 95 ? 'full' : 'filling';
                this.activeTanks++;
            } else {
                tank.status = 'empty';
            }
        }
    }
    
    // Reset all metrics to zero
    _resetMetrics() {
        this.currentInventory = 0;
        this.fillLevel = 0;
        this.temperature = 25;
        this.inputHydrogenRate = 0;
        this.outputHydrogenRate = 0;
        this.netStorageRate = 0;
        this.powerConsumption = 0;
        this.activeTanks = 0;
        
        // Reset tank status
        for (let tank of this.tankStatus) {
            tank.currentLevel = 0;
            tank.fillLevel = 0;
            tank.status = 'empty';
            tank.pressure = 1;
            tank.temperature = 25;
        }
    }
    
    update(deltaTime) {
        if (this.status === 'running') {
            // Check dependencies first
            if (!this._checkDependencies()) {
                this.status = 'error';
                this._resetMetrics();
                return;
            }
            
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
window.StorageSystem = StorageSystem;
// Electrolysis System
// Dependencies loaded via CDN: Math.js

class ElectrolysisSystem {
    constructor() {
        this.isInitialized = false;
        this.status = 'offline';
        this.outputSystem = null;
        
        // System dependencies
        this.powerSystem = null;
        this.waterSystem = null;
        
        // Real-time control parameters
        this.targetTemperature = 70; // °C
        this.targetVoltage = 900; // V
        this.targetCurrent = 1111; // A
        this.targetPressure = 30; // bar
        
        // Current operational parameters
        this.voltage = 0; // V
        this.current = 0; // A
        this.temperature = 20; // °C
        this.pressure = 1; // bar
        this.cellCount = 450;
        
        // Real-time calculated metrics
        this.hydrogenProductionRate = 0; // Nm³/hr
        this.oxygenProductionRate = 0; // Nm³/hr
        this.efficiency = 0; // %
        this.powerInput = 0; // kW
        this.energyCost = 0; // kWh/Nm³ H2
        this.waterConsumption = 0; // L/hr
        
        // Performance analysis metrics
        this.thermalEfficiency = 0; // %
        this.electricalEfficiency = 0; // %
        this.overallEfficiency = 0; // %
        this.performanceScore = 0; // 0-100
        this.operationalHours = 0; // hours
        this.totalHydrogenProduced = 0; // Nm³
        this.totalEnergyConsumed = 0; // kWh
        
        // Chemical constants
        this.molarRatioH2OtoH2 = 1.0; // 1:1 ratio
        this.molarRatioH2toO2 = 2.0; // 2:1 ratio (H2:O2)
        this.waterDensity = 1.0; // kg/L
        this.molarMassH2O = 18.015; // g/mol
        this.molarMassH2 = 2.016; // g/mol
        this.molarMassO2 = 31.999; // g/mol
        
        // Efficiency factors
        this.temperatureEfficiencyFactor = 1.0;
        this.pressureEfficiencyFactor = 1.0;
        this.voltageEfficiencyFactor = 1.0;
        this.currentEfficiencyFactor = 1.0;
        
        // Real-time monitoring
        this.lastUpdateTime = Date.now();
        this.updateInterval = 100; // ms
    }
    
    async init() {
        this.isInitialized = true;
        this.status = 'offline';
        this.lastUpdateTime = Date.now();
    }
    
    setPowerSystem(powerSystem) {
        this.powerSystem = powerSystem;
    }
    
    setWaterSystem(waterSystem) {
        this.waterSystem = waterSystem;
    }
    
    // Real-time control methods
    setTargetTemperature(temp) {
        this.targetTemperature = Math.max(60, Math.min(80, temp));
    }
    
    setTargetVoltage(voltage) {
        this.targetVoltage = Math.max(800, Math.min(1000, voltage));
    }
    
    setTargetCurrent(current) {
        this.targetCurrent = Math.max(800, Math.min(1400, current));
    }
    
    setTargetPressure(pressure) {
        this.targetPressure = Math.max(20, Math.min(40, pressure));
    }
    
    startup() {
        console.log('🔋 Starting electrolysis system...');
        console.log('🔋 Power system status:', this.powerSystem ? this.powerSystem.getStatus() : 'null');
        console.log('🔋 Water system status:', this.waterSystem ? this.waterSystem.getStatus() : 'null');
        
        if (!this._checkDependencies()) {
            console.log('⚠️ Cannot start electrolysis: dependencies not met');
            return false;
        }
        
        this.status = 'starting';
        console.log('🔋 Electrolysis system starting...');
        
        // Initialize pressure to target value
        this.pressure = this.targetPressure;
        
        setTimeout(() => {
            this.status = 'running';
            console.log('🔋 Electrolysis system is now running');
            this._calculateOperationalParameters();
        }, 3000);
        
        return true;
    }
    
    startupThermal() {
        // Start thermal management
        this.temperature = 20;
        const thermalRamp = setInterval(() => {
            this.temperature += 2;
            if (this.temperature >= this.targetTemperature) {
                clearInterval(thermalRamp);
            }
        }, 100);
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
    
    rampUp() {
        if (this.status === 'running' && this._checkDependencies()) {
            // Simulate ramping up production
            const targetProduction = this._calculateMaxProduction();
            const rampInterval = setInterval(() => {
                if (this.hydrogenProductionRate < targetProduction) {
                    this.hydrogenProductionRate += targetProduction * 0.1;
                    this._calculateOperationalParameters();
                } else {
                    clearInterval(rampInterval);
                }
            }, 500);
        }
    }
    
    setOutputSystem(system) {
        this.outputSystem = system;
    }
    
    getStatus() {
        return this.status;
    }
    
    getProductionRate() {
        return this.hydrogenProductionRate;
    }
    
    getEfficiency() {
        return this.overallEfficiency;
    }
    
    getStackVoltage() {
        return this.voltage;
    }
    
    getStackCurrent() {
        return this.current;
    }
    
    getStackTemperature() {
        return this.temperature;
    }
    
    getCellCount() {
        return this.cellCount;
    }
    
    getPowerInput() {
        return this.powerInput;
    }
    
    getEnergyCost() {
        return this.energyCost;
    }
    
    getWaterConsumption() {
        return this.waterConsumption;
    }
    
    getOxygenProductionRate() {
        return this.oxygenProductionRate;
    }
    
    // Performance analysis methods
    getPerformanceScore() {
        return this.performanceScore;
    }
    
    getThermalEfficiency() {
        return this.thermalEfficiency;
    }
    
    getElectricalEfficiency() {
        return this.electricalEfficiency;
    }
    
    getOperationalHours() {
        return this.operationalHours;
    }
    
    getTotalHydrogenProduced() {
        return this.totalHydrogenProduced;
    }
    
    getTotalEnergyConsumed() {
        return this.totalEnergyConsumed;
    }
    
    // Dependency checks
    _checkDependencies() {
        const powerOk = this.powerSystem && this.powerSystem.getStatus() === 'running';
        const waterOk = this.waterSystem && this.waterSystem.getStatus() === 'running';
        
        if (!powerOk) {
            console.log('⚠️ Electrolysis requires power system to be running');
            return false;
        }
        
        if (!waterOk) {
            console.log('⚠️ Electrolysis requires water system to be running');
            return false;
        }
        
        return true;
    }
    
    // Calculate efficiency factors based on operational parameters
    _calculateEfficiencyFactors() {
        // Temperature efficiency factor (optimal: 70°C)
        const tempDiff = Math.abs(this.temperature - 70);
        this.temperatureEfficiencyFactor = Math.max(0.8, 1.0 - (tempDiff / 50) * 0.2);
        
        // Pressure efficiency factor (optimal: 30 bar)
        const pressureDiff = Math.abs(this.pressure - 30);
        this.pressureEfficiencyFactor = Math.max(0.85, 1.0 - (pressureDiff / 20) * 0.15);
        
        // Voltage efficiency factor (optimal: 900V)
        const voltageDiff = Math.abs(this.voltage - 900);
        this.voltageEfficiencyFactor = Math.max(0.9, 1.0 - (voltageDiff / 200) * 0.1);
        
        // Current efficiency factor (optimal: 1111A)
        const currentDiff = Math.abs(this.current - 1111);
        this.currentEfficiencyFactor = Math.max(0.95, 1.0 - (currentDiff / 600) * 0.05);
    }
    
    // Calculate maximum possible production based on power units
    _calculateMaxProduction() {
        if (!this.powerSystem) return 0;
        
        const powerUnits = this.powerSystem.getUnitsRunning();
        const baseProduction = 85; // Nm³/hr per power unit (theoretical maximum)
        return baseProduction * powerUnits;
    }
    
    // Calculate operational parameters based on power and water systems
    _calculateOperationalParameters() {
        if (!this.powerSystem || !this.waterSystem) return;
        
        const powerUnits = this.powerSystem.getUnitsRunning();
        const totalPowerKw = powerUnits * 300; // Total power from units (300 kW per unit)
        const waterFlow = this.waterSystem.getWaterConsumption();
        
        // Calculate voltage and current to match total power
        // Power = Voltage × Current
        // We'll use the target voltage and calculate current to match power
        this.voltage = this.targetVoltage;
        this.current = (totalPowerKw * 1000) / this.voltage; // Convert kW to W, then divide by voltage
        this.powerInput = totalPowerKw; // This should match the power from units
        
        console.log(`🔋 Power calculation: ${powerUnits} units × 300 kW = ${totalPowerKw} kW`);
        console.log(`🔋 Voltage: ${this.voltage}V, Current: ${this.current.toFixed(0)}A, Power: ${this.powerInput} kW`);
        
        // Calculate production rates based on power units and efficiency
        const maxProduction = this._calculateMaxProduction();
        
        // Calculate efficiency factors first
        this._calculateEfficiencyFactors();
        
        // Calculate realistic overall efficiency (70-85% range)
        const baseEfficiency = 75; // Base 75% efficiency
        const efficiencyModifier = this.temperatureEfficiencyFactor * this.pressureEfficiencyFactor * 
                                  this.voltageEfficiencyFactor * this.currentEfficiencyFactor;
        
        this.overallEfficiency = Math.max(70, Math.min(85, baseEfficiency * efficiencyModifier));
        
        // Apply efficiency to production rate
        this.hydrogenProductionRate = maxProduction * (this.overallEfficiency / 100);
        this.oxygenProductionRate = this.hydrogenProductionRate / this.molarRatioH2toO2;
        
        // Calculate water consumption (1 L water produces ~0.111 L H2 at STP)
        this.waterConsumption = this.hydrogenProductionRate * 9.0; // L/hr
        
        // Calculate electrical efficiency based on theoretical vs actual energy
        const theoreticalEnergy = this.hydrogenProductionRate * 3.54; // kWh/Nm³ H2
        this.electricalEfficiency = this.hydrogenProductionRate > 0 ? (theoreticalEnergy / this.powerInput) * 100 : 0;
        this.thermalEfficiency = this.temperatureEfficiencyFactor * 100;
        
        // Calculate energy cost
        this.energyCost = this.hydrogenProductionRate > 0 ? this.powerInput / this.hydrogenProductionRate : 0;
        
        // Calculate performance score
        this.performanceScore = this.overallEfficiency;
        
        console.log(`🔋 Efficiency: Electrical=${this.electricalEfficiency.toFixed(1)}%, Thermal=${this.thermalEfficiency.toFixed(1)}%, Overall=${this.overallEfficiency.toFixed(1)}%`);
        
        // Update totals
        const deltaTime = (Date.now() - this.lastUpdateTime) / 3600000; // Convert to hours
        if (this.status === 'running') {
            this.operationalHours += deltaTime;
            this.totalHydrogenProduced += this.hydrogenProductionRate * deltaTime;
            this.totalEnergyConsumed += this.powerInput * deltaTime;
        }
        this.lastUpdateTime = Date.now();
    }
    
    // Reset all metrics to zero
    _resetMetrics() {
        this.voltage = 0;
        this.current = 0;
        this.temperature = 20;
        this.pressure = 1;
        this.hydrogenProductionRate = 0;
        this.oxygenProductionRate = 0;
        this.efficiency = 0;
        this.powerInput = 0;
        this.energyCost = 0;
        this.waterConsumption = 0;
        this.overallEfficiency = 0;
        this.thermalEfficiency = 0;
        this.electricalEfficiency = 0;
        this.performanceScore = 0;
    }
    
    update(deltaTime) {
        if (this.status === 'running') {
            // Check dependencies first
            if (!this._checkDependencies()) {
                this.status = 'error';
                this._resetMetrics();
                return;
            }
            
            // Update temperature towards target with realistic variations
            const tempDiff = this.targetTemperature - this.temperature;
            this.temperature += tempDiff * 0.01 + (Math.random() - 0.5) * 2;
            this.temperature = Math.max(60, Math.min(80, this.temperature));
            
            // Update pressure towards target with realistic variations
            const pressureDiff = this.targetPressure - this.pressure;
            this.pressure += pressureDiff * 0.005 + (Math.random() - 0.5) * 0.5;
            this.pressure = Math.max(20, Math.min(40, this.pressure));
            
            console.log(`🔋 Pressure: ${this.pressure.toFixed(1)} bar (target: ${this.targetPressure} bar)`);
            
            // Recalculate operational parameters
            this._calculateOperationalParameters();
        }
    }
    
    triggerCellFailure() {
        console.log('⚠️ Electrolysis cell failure triggered');
        this.cellCount = Math.max(400, this.cellCount - 10);
        this.overallEfficiency = Math.max(70, this.overallEfficiency - 3);
        this._calculateOperationalParameters();
    }
    
    triggerTemperatureExcursion() {
        console.log('⚠️ Temperature excursion triggered');
        this.temperature = 90; // High temperature
        this.overallEfficiency = Math.max(70, this.overallEfficiency - 5);
        this._calculateOperationalParameters();
    }
    
    destroy() {
        this.isInitialized = false;
        this.status = 'offline';
    }
}

// Make globally accessible
window.ElectrolysisSystem = ElectrolysisSystem;

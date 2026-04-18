// Global state
let currentSimulation = null;
let simulationResults = null;

// Check if PageReplacementSimulator is available
window.addEventListener('load', function() {
    if (typeof PageReplacementSimulator === 'undefined') {
        console.error('ERROR: PageReplacementSimulator class not loaded!');
        console.error('Make sure js/algorithm.js is loaded before js/visualizer.js');
    } else {
        console.log('✓ PageReplacementSimulator class loaded successfully');
    }
});

// Run simulation
function runSimulation() {
    console.log('Running simulation...');
    const pageSequenceInput = document.getElementById('pageSequence').value.trim();
    const frameCountInput = document.getElementById('frameCount').value.trim();
    const algorithm = document.getElementById('algorithm').value;

    console.log('Page sequence:', pageSequenceInput);
    console.log('Frame count:', frameCountInput);
    console.log('Algorithm:', algorithm);

    if (!pageSequenceInput) {
        alert('Please enter a page reference string');
        return;
    }

    if (!frameCountInput) {
        alert('Please enter number of frames');
        return;
    }

    try {
        const pageSequence = pageSequenceInput.split(',').map(p => {
            const trimmed = p.trim();
            const num = parseInt(trimmed, 10);
            if (isNaN(num)) {
                throw new Error(`Invalid page number: "${trimmed}"`);
            }
            return num;
        });
        const frameCount = parseInt(frameCountInput, 10);
        
        // Validate page sequence
        if (pageSequence.length === 0) {
            throw new Error('Page sequence is empty');
        }

        // Validate frame count
        if (isNaN(frameCount) || frameCount < 1 || frameCount > 10) {
            throw new Error('Frame count must be a number between 1 and 10');
        }

        // Create and run simulator
        currentSimulation = new PageReplacementSimulator(pageSequence, frameCount, algorithm);
        currentSimulation.run();
        simulationResults = currentSimulation.getResults();

        updateDetailsTable();
        updateTimeline();
        updateStatistics();
        console.log('Simulation completed successfully!');

    } catch (error) {
        console.error('Error running simulation:', error);
        alert('Error running simulation: ' + error.message);
    }
}

// Update statistics
function updateStatistics() {
    if (!simulationResults) return;

    document.getElementById('totalRefs').textContent = simulationResults.totalReferences;
    document.getElementById('pageFaults').textContent = simulationResults.pageFaults;
    document.getElementById('hitRate').textContent = simulationResults.hitRate + '%';
    document.getElementById('faultRate').textContent = simulationResults.faultRate + '%';
}

// Update timeline
function updateTimeline() {
    if (!simulationResults) return;

    const timeline = document.getElementById('timeline');
    timeline.innerHTML = '';

    simulationResults.steps.forEach((step, index) => {
        const item = document.createElement('div');
        item.className = 'timeline-item';
        item.id = `timeline-${index}`;

        const page = document.createElement('div');
        page.className = `timeline-page ${step.isFault ? 'fault' : 'hit'}`;
        page.textContent = step.page;

        const label = document.createElement('div');
        label.className = 'timeline-label';
        label.textContent = `${step.isFault ? '✗' : '✓'}`;

        item.appendChild(page);
        item.appendChild(label);
        timeline.appendChild(item);
    });
}

// Update details table with error handling
function updateDetailsTable() {
    try {
        if (!simulationResults) {
            console.warn('No simulation results to display');
            return;
        }

        const tableBody = document.getElementById('tableBody');
        if (!tableBody) {
            console.error('tableBody element not found!');
            return;
        }

        tableBody.innerHTML = '';

        simulationResults.steps.forEach((step, index) => {
            try {
                const row = document.createElement('tr');
                row.className = step.isFault ? 'fault-row' : 'hit-row';

                const stepCell = document.createElement('td');
                stepCell.textContent = step.step;
                row.appendChild(stepCell);

                const pageCell = document.createElement('td');
                pageCell.textContent = step.page;
                row.appendChild(pageCell);

                const memoryCell = document.createElement('td');
                if (step.frames && step.frames.length > 0) {
                    memoryCell.innerHTML = step.frames.map(f => `<span style="display: inline-block; background: #00d4ff; color: white; padding: 2px 8px; border-radius: 4px; margin-right: 4px;">${f}</span>`).join('');
                } else {
                    memoryCell.textContent = 'Empty';
                }
                row.appendChild(memoryCell);

                const faultCell = document.createElement('td');
                faultCell.innerHTML = step.isFault ? '<span style="color: #f97316; font-weight: 700;">FAULT</span>' : '<span style="color: #14b8a6; font-weight: 700;">HIT</span>';
                row.appendChild(faultCell);

                tableBody.appendChild(row);
            } catch (stepError) {
                console.error('Error in step', index, stepError);
            }
        });
    } catch (error) {
        console.error('Error updating table:', error);
        alert('Error displaying results: ' + error.message);
    }
}

// Reset simulation
function resetSimulation() {
    console.log('Resetting simulation...');
    currentSimulation = null;
    simulationResults = null;

    document.getElementById('pageSequence').value = '';
    document.getElementById('frameCount').value = '';
    document.getElementById('tableBody').innerHTML = '';
    document.getElementById('timeline').innerHTML = '';

    document.getElementById('pageFaults').textContent = '0';
    document.getElementById('hitRate').textContent = '0%';
    document.getElementById('faultRate').textContent = '0%';
    document.getElementById('totalRefs').textContent = '0';
    console.log('Reset completed successfully!');
}

// Load example
function loadExample() {
    console.log('Loading example...');
    const examples = [
        { sequence: '1,2,3,4,1,2,5,1,2,3,4,5', frames: 3 },
        { sequence: '7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1', frames: 4 },
        { sequence: '1,2,3,4,5,1,2,3,4,5', frames: 3 },
        { sequence: '4,3,2,1,4,5,6,3,2,1,5', frames: 4 }
    ];

    const randomExample = examples[Math.floor(Math.random() * examples.length)];
    console.log('Selected example:', randomExample);
    document.getElementById('pageSequence').value = randomExample.sequence;
    document.getElementById('frameCount').value = randomExample.frames;
    console.log('Example loaded successfully!');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Page loaded, initializing...');
    
    // Verify elements exist
    const pageSeqInput = document.getElementById('pageSequence');
    if (!pageSeqInput) {
        console.error('pageSequence element not found!');
    }
    
    // Allow Enter key to run simulation
    if (pageSeqInput) {
        pageSeqInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                runSimulation();
            }
        });
    }
    
    // Verify functions exist
    console.log('runSimulation function:', typeof runSimulation);
    console.log('loadExample function:', typeof loadExample);
    console.log('resetSimulation function:', typeof resetSimulation);
    
    // Expose functions to global window object for inline onclick handlers
    window.runSimulation = runSimulation;
    window.loadExample = loadExample;
    window.resetSimulation = resetSimulation;
    console.log('✓ Functions exposed to global window object');
});

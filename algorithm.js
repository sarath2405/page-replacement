// Page Replacement Algorithm Implementations

class PageReplacementSimulator {
    constructor(pageSequence, frameCount, algorithm) {
        this.pageSequence = pageSequence.map(p => parseInt(p));
        this.frameCount = frameCount;
        this.algorithm = algorithm;
        this.frames = [];
        this.steps = [];
        this.pageFaults = 0;
        this.pageHits = 0;
        this.lastUsed = {}; // For LRU
        this.futureUse = {}; // For Optimal
        this.insertionTime = {}; // For FIFO - track when each page was inserted
        this.insertionCounter = 0; // Counter for insertion order
    }

    // Prepare future use data for Optimal algorithm
    prepareFutureUse() {
        this.futureUse = {};
        for (let i = 0; i < this.pageSequence.length; i++) {
            const page = this.pageSequence[i];
            if (!this.futureUse[page]) {
                this.futureUse[page] = [];
            }
            this.futureUse[page].push(i);
        }
    }

    // Get next use time for a page (used by Optimal algorithm)
    getNextUseTime(page, currentStep) {
        if (!this.futureUse[page]) return Infinity;
        // Find the first occurrence of this page AFTER currentStep
        for (let i = 0; i < this.futureUse[page].length; i++) {
            if (this.futureUse[page][i] > currentStep) {
                return this.futureUse[page][i];
            }
        }
        return Infinity; // Page will not be used again
    }

    // Run the simulation
    run() {
        this.prepareFutureUse();
        
        for (let step = 0; step < this.pageSequence.length; step++) {
            const page = this.pageSequence[step];
            let isFault = false;

            // Check if page is already in memory
            if (this.frames.includes(page)) {
                this.pageHits++;
                
                // Update access info for LRU
                if (this.algorithm === 'lru') {
                    this.lastUsed[page] = step;
                }
            } else {
                this.pageFaults++;
                isFault = true;

                if (this.frames.length < this.frameCount) {
                    // Empty slot available
                    this.frames.push(page);
                    // Track insertion time for FIFO
                    this.insertionTime[page] = this.insertionCounter++;
                } else {
                    // Replace a page
                    const pageToReplace = this.selectPageToReplace(step);
                    const replacedPage = this.frames[pageToReplace];
                    delete this.insertionTime[replacedPage]; // Remove old page from tracking
                    this.frames[pageToReplace] = page;
                    // Track insertion time for FIFO
                    this.insertionTime[page] = this.insertionCounter++;
                }

                // Initialize counters
                if (this.algorithm === 'lru') {
                    this.lastUsed[page] = step;
                }
            }

            // Store step information
            this.steps.push({
                step: step + 1,
                page: page,
                frames: [...this.frames],
                isFault: isFault
            });
        }
    }

    // Select which page to replace
    selectPageToReplace(currentStep) {
        switch (this.algorithm) {
            case 'fifo':
                return this.fifoReplace();
            case 'lru':
                return this.lruReplace(currentStep);
            case 'optimal':
                return this.optimalReplace(currentStep);
            default:
                return 0;
        }
    }

    // FIFO: Replace the page that has been in memory longest
    fifoReplace() {
        let minInsertionTime = Infinity;
        let pageIndex = 0;

        for (let i = 0; i < this.frames.length; i++) {
            const page = this.frames[i];
            const insertTime = this.insertionTime[page] || 0;
            
            if (insertTime < minInsertionTime) {
                minInsertionTime = insertTime;
                pageIndex = i;
            }
        }

        return pageIndex;
    }

    // LRU: Replace the least recently used page
    lruReplace(currentStep) {
        let minTime = Infinity;
        let pageIndex = 0;

        for (let i = 0; i < this.frames.length; i++) {
            const page = this.frames[i];
            const lastUseTime = this.lastUsed[page] || -1;
            
            if (lastUseTime < minTime) {
                minTime = lastUseTime;
                pageIndex = i;
            }
        }

        return pageIndex;
    }

    // Optimal: Replace the page that will be used farthest in the future
    optimalReplace(currentStep) {
        let maxFutureTime = -1;
        let pageIndex = 0;

        for (let i = 0; i < this.frames.length; i++) {
            const page = this.frames[i];
            const nextUseTime = this.getNextUseTime(page, currentStep);
            
            // Choose the page with the farthest next use time
            if (nextUseTime > maxFutureTime) {
                maxFutureTime = nextUseTime;
                pageIndex = i;
            }
        }

        return pageIndex;
    }

    // Get results
    getResults() {
        const totalReferences = this.pageSequence.length;
        const hitRate = (this.pageHits / totalReferences * 100).toFixed(2);
        const faultRate = (this.pageFaults / totalReferences * 100).toFixed(2);

        return {
            pageFaults: this.pageFaults,
            pageHits: this.pageHits,
            hitRate: hitRate,
            faultRate: faultRate,
            totalReferences: totalReferences,
            steps: this.steps
        };
    }
}

// Export for use in other files
window.PageReplacementSimulator = PageReplacementSimulator;

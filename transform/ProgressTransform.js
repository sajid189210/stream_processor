const { Transform } = require('stream');

class ProgressTransform extends Transform {
    constructor(options = {}) {
        super();
        this.totalBytes = options.totalBytes || 0;
        this.bytesProcessed = 0;
        this.startTime = Date.now();
        this.lastUpdate = 0;
        this.updateInterval = 100; // Update every 100ms max
        this.barWidth = 40;
    }

    _transform(chunk, encoding, callback) {
        this.bytesProcessed += chunk.length;
        this._maybeUpdateProgress();
        this.push(chunk);
        callback();
    }

    _flush(callback) {
        this._updateProgress(true); // Force final update
        callback();
    }

    _maybeUpdateProgress() {
        const now = Date.now();
        if (now - this.lastUpdate >= this.updateInterval) {
            this._updateProgress();
        }
    }

    _updateProgress(force = false) {
        if (!force && Date.now() - this.lastUpdate < this.updateInterval) return;
        this.lastUpdate = Date.now();

        if (this.totalBytes <= 0) {
            // Unknown total - show bytes processed
            process.stderr.write(
                `\rProcessing: ${this._formatBytes(this.bytesProcessed)} processed`
            );
            return;
        }

        const percent = Math.min(100, (this.bytesProcessed / this.totalBytes) * 100);
        const filled = Math.round((percent / 100) * this.barWidth);
        const empty = this.barWidth - filled;
        
        const bar = '█'.repeat(filled) + '░'.repeat(empty);
        const elapsed = ((Date.now() - this.startTime) / 1000).toFixed(1);
        const rate = this.bytesProcessed / (Date.now() - this.startTime) * 1000; // bytes/sec
        const eta = rate > 0 ? ((this.totalBytes - this.bytesProcessed) / rate).toFixed(1) : '?';
        
        process.stderr.write(
            `\r[${bar}] ${percent.toFixed(1)}% | ` +
            `${this._formatBytes(this.bytesProcessed)}/${this._formatBytes(this.totalBytes)} | ` +
            `${elapsed}s | ${this._formatBytes(rate)}/s | ETA: ${eta}s`
        );
    }

    _formatBytes(bytes) {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
        return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`;
    }
}

module.exports = ProgressTransform;
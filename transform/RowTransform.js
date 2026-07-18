const { Transform } = require('stream');

class RowTransform extends Transform {
    constructor() {
        super();

        this.leftOvers = '';
    }

    _transform(chunk, encoding, callback) {
        const strChunk = this.leftOvers + chunk.toString();
        this.leftOvers = '';

        const rows = strChunk.split(/\r?\n/);

        if (!strChunk.endsWith('\n')) {
            this.leftOvers = rows.pop();
        }

        for (const row of rows) {
            if (row.length > 0) {
                this.push(row);
            }
        }

        callback()
    }

    _flush(callback) {
        if (this.leftOvers.length > 0) {
            this.push(this.leftOvers);
        }

        callback();
    }
}

module.exports = RowTransform;
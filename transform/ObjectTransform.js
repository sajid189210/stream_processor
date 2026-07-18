const { Transform } = require('stream');

class ObjectTransform extends Transform {
    constructor() {
        super({
            objectMode: true
        });

        this.headers = null;
    }

    _transform(chunk, encoding, callback) {
        if (!this.headers) {
            this.headers = chunk;
            callback()
            return;
        }

        const pairs = this.headers.map((key, index) => [key, chunk[index] ?? ""]);

        const formatter = Object.fromEntries(pairs);

        for (const key in formatter) {
            if (!key) delete formatter[key];
        }

        this.push(formatter);

        callback();
    }

    _flush(callback) {
        if (!this.headers) {
            callback(new Error('Empty file or no headers'));
        }
        callback();
    }
}

module.exports = ObjectTransform;
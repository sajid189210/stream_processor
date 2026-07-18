const { Transform } = require('stream');

class JsonTransform extends Transform {
    constructor() {
        super({
            writableObjectMode: true
        });
    }
    _transform(chunk, encoding, callback) {
        callback(null, JSON.stringify(chunk, null, 2) + '\n');
    }
}

module.exports = JsonTransform;
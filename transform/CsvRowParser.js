const { Transform } = require('stream');

class CsvRowParser extends Transform {
    constructor() {
        super({
            objectMode: true
        });
    }

    _transform(chunk, encoding, callback) {
        const row = chunk.toString();

        let result = [];
        let insideQuotes = false;
        let value = '';

        for (let i = 0; i < row.length; i++) {
            const char = row[i];

            if (insideQuotes) {
                switch (char) {
                    case '"':
                        if (row[i + 1] === '"') {
                            value += '"';
                            i++;
                        } else {
                            insideQuotes = false;
                        }
                        break;

                    default:
                        value += char;
                }
            } else {
                switch (char) {
                    case '"':
                        insideQuotes = true;
                        break;

                    case ',':
                        result.push(value);
                        value = '';
                        break;

                    default:
                        value += char;
                }
            }
        }

        result.push(value);
        this.push(result);

        callback();
    }

    _flush(callback) {
        if (this.insideQuotes) {
            console.warn('Warning: Unclosed quote in CSV, treating as literal');
        }
        callback();
    }
}

module.exports = CsvRowParser;
const { createReadStream, statSync, createWriteStream, existsSync, } = require('fs');
const { pipeline } = require('stream');
const RowTransform = require('./transform/RowTransform');
const CsvRowParser = require('./transform/CsvRowParser');
const ObjectTransform = require('./transform/ObjectTransform');
const JsonTransform = require('./transform/JsonTransform');
const ProgressTransform = require('./transform/ProgressTransform');

const filePath = process.argv[2];

if (!existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    process.exit(1);
}

const { size: fileSize } = statSync(filePath);

pipeline(
    createReadStream(filePath, {
        encoding: 'utf-8',
        highWaterMark: 64 * 1024, //64KB
    }),

    new ProgressTransform({ totalBytes: fileSize }),

    new RowTransform,

    new CsvRowParser,

    new ObjectTransform,

    new JsonTransform,

    createWriteStream('output/output.jsonl', { flags: "w", }),

    (err) => {
        if (err) {
            console.error(err);
            process.exit(1);
        } else {
            // Clear progress line and show completion
            process.stderr.write('\r\x1b[K');
            console.log("CSV to JSONL conversion completed successfully.");
        }
    }
);

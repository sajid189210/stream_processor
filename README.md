# StreamProcessor

A Node.js stream-based CSV to JSONL processor built with Node.js streams. This project demonstrates a streaming pipeline that converts CSV files to JSON Lines (JSONL) format using Node.js streams and the pipeline API.

## Features

- **Stream-based processing** - Efficiently processes large CSV files without loading everything into memory
- **CSV to JSONL conversion** - Converts CSV files to JSON Lines format
- **Proper CSV parsing** - Handles quoted fields, escaped quotes, and commas within quoted fields
- **Object mode streams** - Uses Node.js object mode streams for efficient object transformation
- **Pipeline-based architecture** - Uses Node.js `pipeline` API for proper error handling and cleanup

## Architecture

The project uses a pipeline of transform streams:

```
CSV File → ReadStream → ProgressTransform → RowTransform → CsvRowParser → ObjectTransform → JsonTransform → WriteStream → JSONL File
```

### Stream Pipeline Components

1. **`createReadStream`** - Reads the CSV file with UTF-8 encoding and a 64KB `highWaterMark` for balanced memory and throughput
2. **`ProgressTransform`** - Tracks bytes read and displays a real-time progress bar in the terminal (requires `totalBytes` from `statSync`)
3. **`RowTransform`** - Splits the incoming data stream into individual CSV rows (handles line endings)
4. **`CsvRowParser`** - Parses each CSV row into an array of fields, handling:
   - Quoted fields
   - Escaped quotes (`""` → `"`)
   - Commas within quoted fields
5. **`ObjectTransform`** - Converts arrays of values into objects using the first row as headers
6. **`JsonTransform`** - Converts each object to a JSON string with pretty formatting
7. **`createWriteStream`** - Writes JSONL output to `output/output.jsonl`

## Project Structure

```
StreamProcessor/
├── app.js              # Main application entry point
├── package.json        # Project configuration
├── pnpm-lock.yaml      # pnpm lock file
├── .gitignore          # Git ignore rules
├── transform/          # Transform stream classes (referenced in app.js)
│   ├── ProgressTransform.js  # Tracks and displays stream progress
│   ├── RowTransform.js       # Splits stream into CSV rows
│   ├── CsvRowParser.js       # Parses CSV rows into field arrays
│   ├── ObjectTransform.js    # Converts arrays to objects with headers
│   └── JsonTransform.js      # Converts objects to JSON strings
├── inputs/             # Input CSV files (gitignored)
└── output/             # Output JSONL files (gitignored)
```

## Installation

```bash
# Install dependencies using pnpm
pnpm install

# Or with npm
npm install
```

## Usage

```bash
node app.js <path-to-csv-file>
```

The output will be written to `output/output.jsonl` in JSON Lines format.

### Example

```bash
node app.js inputs/data.csv
```

**Input (input.csv):**
```csv
name,age,city
"John Doe",30,"New York"
"Jane Smith",25,"Los Angeles"
"Bob ""The Builder"" Johnson",35,"Chicago"
```

**Output (output/output.jsonl):**
```json
{
  "name": "John Doe",
  "age": "30",
  "city": "New York"
}
{
  "name": "Jane Smith",
  "age": "25",
  "city": "Los Angeles"
}
{
  "name": "Bob \"The Builder\" Johnson",
  "age": "35",
  "city": "Chicago"
}
```

## Stream Classes

### ProgressTransform
Displays a real-time progress bar (`stderr`) showing bytes processed vs total file size. Uses `totalBytes` to calculate percentage and clears the line on completion.

### RowTransform
Transforms a stream of text chunks into individual CSV rows by splitting on line endings (`\r\n` or `\n`). Handles buffering of partial lines across chunks.

### CsvRowParser
Parses a CSV row string into an array of field values. Properly handles:
- Quoted fields (`"value"`)
- Escaped quotes within quoted fields (`""` → `"`)
- Commas within quoted fields
- Empty fields

### ObjectTransform
Transforms arrays of values into objects using the first row as headers. The first chunk received is treated as headers, subsequent chunks are mapped to objects.

### JsonTransform
Transforms objects into formatted JSON strings with newline delimiters for JSONL format.

## Dependencies

- **express** (^5.2.1) - Listed in package.json but not used in the stream processing (may be for future API development)
- **Node.js built-in modules:**
  - `fs` - File system operations
  - `stream` - Stream utilities (Transform, pipeline)
  - `path` - Path utilities


## Requirements

- Node.js (version compatible with `pipeline` API - Node 10+)
- pnpm 10.11.1 (or npm)

## Git Ignore

The following are ignored by git:
- `node_modules/` - Dependencies
- `inputs/` - Input CSV files (may contain sensitive data)
- `output/` - Generated output files

## License

ISC License
# All-in-One Tools

A collection of 21 free browser tools for PDFs, images, generators, calculators and AI tasks. Most tools run fully in your browser, so your files stay on your device.

## Tools

**AI Tools** (need the optional backend)
- AI Humanizer — rewrite text to sound naturally human
- AI Image Detector — estimate if an image is AI-generated

**PDF Tools**
- PDF → Images
- Images → PDF
- Merge PDFs
- PDF Compressor
- PDF Editor (reorder, rotate, delete pages, add text)
- PDF → Word (`.docx`)
- Word → PDF (`.docx` text to PDF)
- PDF OCR

**Image Tools**
- Image Converter (PNG, JPG, WEBP, BMP)
- Image Compressor
- Image Cropper
- Image Upscaler (2x / 4x)
- Watermark Remover (manual brush)

**Generators & Utilities**
- QR Code Generator
- Password Generator

**Calculators & Converters**
- Age Calculator
- BMI Calculator
- Unit Converter
- Currency Converter (live ECB rates from the Frankfurter API)

## Run it

### Without the backend

Open `index.html` in a browser. All tools work except **AI Humanizer** and **AI Image Detector**. No install is needed.

The Currency Converter needs an internet connection to load exchange rates.

### With the backend (also enables the AI tools)

The backend serves the site and proxies OpenRouter requests, so your API key stays secret on the server.

1. Install Node.js 18 or newer.
2. Install dependencies and start the server:

   ```bash
   npm install
   npm start
   ```

3. Open <http://localhost:3000>.

4. To use the AI tools, copy `.env.example` to `.env`, add your OpenRouter key, and restart the server:

   ```bash
   cp .env.example .env
   # then set OPENROUTER_API_KEY in .env
   ```

   Get a free key at <https://openrouter.ai/keys>.

## Environment variables

| Name | Required | Default | Purpose |
| --- | --- | --- | --- |
| `OPENROUTER_API_KEY` | For the AI tools | (none) | OpenRouter API key |
| `OPENROUTER_TEXT_MODEL` | No | `meta-llama/llama-3.3-70b-instruct:free` | Model for AI Humanizer |
| `OPENROUTER_VISION_MODEL` | No | `meta-llama/llama-3.2-11b-vision-instruct:free` | Model for AI Image Detector |
| `PORT` | No | `3000` | Port for the local server |
| `HOST` | No | `127.0.0.1` | Bind address. Loopback by default so the AI proxy (and your key) is not reachable from other machines; set only if you mean to expose it, behind your own auth |
| `AI_RATE_LIMIT_PER_MINUTE` | No | `20` | Max AI requests per client per minute |
| `ALLOW_FILE_ORIGIN` | No | `true` | Allow `file://` pages (`Origin: null`) to call the AI endpoints; set `false` to refuse them |

The AI endpoints refuse cross-site browser requests and CORS is limited to loopback/`file://` origins, so other websites cannot spend your OpenRouter key. Static serving is allowlisted to the site itself (`index.html`, `tools/`, `assets/`); `server.js`, `.env` and other files are not downloadable.

## API endpoints

The backend exposes three endpoints. The local tools do not use them.

| Method | Path | Body | Result |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Server status, `keyConfigured`, model names |
| `POST` | `/api/humanize` | `{ text, tone, strength }` | `{ result, model }` |
| `POST` | `/api/detect-image` | `{ image }` (data URL) | `{ ai_probability, verdict, signals, reasoning, model }` |

Text for `/api/humanize` is limited to about 12,000 characters.

If you open the site from `file://`, the pages assume the backend is at `http://localhost:3000`. You can set a different base URL in the browser with `localStorage.setItem('aiot-api', 'https://your-server')`.

## Project structure

```
.
├── index.html          # Home page and tool catalog
├── server.js           # Optional Express backend and OpenRouter proxy
├── assets/
│   ├── css/styles.css
│   └── js/main.js      # Shared helpers (AIO)
├── tools/              # One HTML page per tool
├── .env.example        # Example environment file
└── package.json
```

## Privacy

- Browser-only tools process files on your device. Files are not uploaded.
- AI tools send your text or image to OpenRouter to get a model response.
- The API key stays in `.env` on the server and is not sent to the browser.
- Currency rates come from `api.frankfurter.app`.

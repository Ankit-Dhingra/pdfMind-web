# PDFMind

Upload a PDF and ask it questions. Answers come only from your file, stream in live and point to the page and lines they came from.

**Live app:** https://pdf-mind-web.vercel.app (you can try it as a guest)<br />
**Server code:** [pdfMind-server](https://github.com/Ankit-Dhingra/pdfMind-server)

![PDFMind answering a question about a PDF](docs/app.png)

## What it does

- Upload a PDF up to 10 MB and start a chat with it
- Answers stream in word by word, with page and line sources
- Follow-up questions work, because each chat remembers its last messages
- Every PDF has its own chat, saved to your account
- Guests can try 1 PDF and 2 questions without signing up

## Built with

React, Vite, Tailwind CSS, React Router and Axios. It is hosted on Vercel.

## Run it on your computer

1. Start the server first. The steps are in [pdfMind-server](https://github.com/Ankit-Dhingra/pdfMind-server).
2. In `.env`, set `VITE_API_URL` to your server, for example `http://localhost:5000/api`.
3. Then run:

```bash
npm install
npm run dev
```

## Where things are

| Folder | What is inside |
| --- | --- |
| `src/pages` | Landing, login, register and chat pages |
| `src/components` | Sidebar, upload panel, messages and the chat box |
| `src/hooks/useChat.js` | Sends questions and reads the streamed answer |
| `src/context` | Sign-in and toast messages |

Built by [Ankit Dhingra](https://ankitdhingra.in).

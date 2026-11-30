import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { DEFAULT_FAQS, DEFAULT_THRESHOLDS } from './src/data/faqs.js';
import { classifyMatcherError, runMatchingPipeline, warmupFaqEmbeddings, } from './server/matcher.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;
async function startServer() {
    const app = express();
    app.use(express.json({ limit: '1mb' }));
    app.get('/api/health', (_req, res) => {
        res.json({
            ok: true,
            hasApiKey: Boolean(process.env.GEMINI_API_KEY),
        });
    });
    app.post('/api/embeddings/warmup', async (req, res) => {
        try {
            const faqs = Array.isArray(req.body?.faqs)
                ? req.body.faqs
                : DEFAULT_FAQS;
            const count = await warmupFaqEmbeddings(faqs);
            res.json({ ok: true, embeddedCount: count });
        }
        catch (error) {
            const classified = classifyMatcherError(error);
            res.status(classified.status).json({
                error: classified.message,
                errorCode: classified.code,
                retryAfterSeconds: classified.retryAfterSeconds,
            });
        }
    });
    app.post('/api/chat', async (req, res) => {
        try {
            const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
            if (!query) {
                res.status(400).json({ error: 'Please enter a non-empty question.' });
                return;
            }
            if (query.length > 500) {
                res.status(400).json({
                    error: 'Please keep questions under 500 characters.',
                });
                return;
            }
            const faqs = Array.isArray(req.body?.faqs)
                ? req.body.faqs
                : DEFAULT_FAQS;
            const clamp = (val, min, max, fallback) => typeof val === 'number' && Number.isFinite(val)
                ? Math.min(max, Math.max(min, val))
                : fallback;
            const incomingThresholds = req.body?.thresholds;
            const thresholds = {
                minScopeSimilarity: clamp(incomingThresholds?.minScopeSimilarity, 0, 1, DEFAULT_THRESHOLDS.minScopeSimilarity),
                minFaqCosineScore: clamp(incomingThresholds?.minFaqCosineScore, 0, 1, DEFAULT_THRESHOLDS.minFaqCosineScore),
                crossEncoderThreshold: clamp(incomingThresholds?.crossEncoderThreshold, -5, 5, DEFAULT_THRESHOLDS.crossEncoderThreshold),
                topKCandidates: Math.round(clamp(incomingThresholds?.topKCandidates, 1, 10, DEFAULT_THRESHOLDS.topKCandidates)),
                safetyMode: incomingThresholds?.safetyMode === 'strict_keyword'
                    ? 'strict_keyword'
                    : DEFAULT_THRESHOLDS.safetyMode,
            };
            const result = await runMatchingPipeline(query, faqs, thresholds);
            res.json(result);
        }
        catch (error) {
            const classified = classifyMatcherError(error);
            if (classified.status >= 500 && classified.code === 'UNKNOWN') {
                console.error('Matching pipeline error:', error);
            }
            else {
                console.warn(`Matching pipeline (${classified.code}): ${classified.message}`);
            }
            res.status(classified.status).json({
                error: classified.message,
                errorCode: classified.code,
                retryAfterSeconds: classified.retryAfterSeconds,
            });
        }
    });
    if (process.env.NODE_ENV !== 'production') {
        const vite = await createViteServer({
            server: { middlewareMode: true },
            appType: 'spa',
        });
        app.use(vite.middlewares);
    }
    else {
        const distPath = path.resolve(__dirname, 'dist');
        app.use(express.static(distPath));
        app.get('*', (_req, res) => {
            res.sendFile(path.join(distPath, 'index.html'));
        });
    }
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`The Clean Divorce FAQ Assistant listening on http://localhost:${PORT}`);
    });
}
startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
});

import 'dotenv/config';
import app from './app.js';
import http from 'http';  
import { initSocket } from '#lib/socket'; 
import { logger } from '#lib/logger';
import {env} from '#config/env'

const PORT = env.PORT || 3000;
const httpServer = http.createServer(app);

// Initialiser Socket.io
initSocket(httpServer);

httpServer.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
});

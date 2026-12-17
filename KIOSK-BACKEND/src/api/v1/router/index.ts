import express,{ Router } from 'express';

import dashboardRouter from './dashboardRouter/dashboardRouter';
import appRouter from './appRouter/appRouter';

const apiRouter: Router = express.Router();

apiRouter.use("/app", appRouter);
apiRouter.use("/kiosk", appRouter);
apiRouter.use("/dashboard", dashboardRouter);

export default apiRouter;
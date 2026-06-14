import { Router, type IRouter } from "express";
import healthRouter from "./health";
import scholarshipsRouter from "./scholarships";
import categoriesRouter from "./categories";
import countriesRouter from "./countries";
import universitiesRouter from "./universities";
import savedRouter from "./saved";
import applicationsRouter from "./applications";
import profileRouter from "./profile";
import blogRouter from "./blog";
import newsletterRouter from "./newsletter";
import submissionsRouter from "./submissions";
import statsRouter from "./stats";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(scholarshipsRouter);
router.use(categoriesRouter);
router.use(countriesRouter);
router.use(universitiesRouter);
router.use(savedRouter);
router.use(applicationsRouter);
router.use(profileRouter);
router.use(blogRouter);
router.use(newsletterRouter);
router.use(submissionsRouter);
router.use(statsRouter);
router.use(adminRouter);

export default router;

import nodeCron from "node-cron";
import Request from "../models/requests.js";
import { endOfDay, startOfDay, subDays } from 'date-fns'

const yesterday = subDays(new Date(), 1);
const startOfYesterday = startOfDay(yesterday);
const endOfYesterday = endOfDay(yesterday);

    
nodeCron.schedule("0 7 * * *", async () => {
    try {
        const pendingRequests = await Request.find({
            status: "interested",
            createdAt: {
                $gte: startOfYesterday,
                $lte: endOfYesterday
            }
        }).populate("fromReqId toReqId", "emailId")

        const getUniqueEmailIds = new Set();
        
        pendingRequests.forEach((req) => {
            getUniqueEmailIds.add(req?.fromReqId?.emailId)
            getUniqueEmailIds.add(req?.toReqId?.emailId)
        })
        
    } catch (error) {
        
    }
})

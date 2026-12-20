import { getCampus } from "@/data/campuses";
import { waitingOrders } from "@/data/waiting-orders";
import { findCampusCircle, type CircleOrder, type MatchOutcome } from "@/lib/matching";

export type MatchRequest = {
  order: CircleOrder;
  /** True on the second attempt, after the student waited in the short matching window. */
  afterWaitWindow: boolean;
};

/**
 * The one seam between the screens and order matching. Replace `demoMatchingService`
 * with a client for the real backend (or a Swiggy MCP bridge) and nothing else changes.
 */
export interface MatchingService {
  findMatch(request: MatchRequest): Promise<MatchOutcome>;
}

const DEMO_DELAY_MS = 3400;

export const demoMatchingService: MatchingService = {
  findMatch({ order, afterWaitWindow }) {
    const campus = getCampus(order.campusId);
    const pool = waitingOrders.filter((o) => afterWaitWindow || !o.arrivesDuringWait);
    const outcome = findCampusCircle(order, pool, campus);
    return new Promise((resolve) => setTimeout(() => resolve(outcome), DEMO_DELAY_MS));
  },
};

export const matchingService: MatchingService = demoMatchingService;

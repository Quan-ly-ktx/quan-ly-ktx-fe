import { apiClient } from "../services/api/client";

export { apiClient };

import { authApi } from "../services/api/authApi";
import { userApi } from "../services/api/userApi";
import { vehicleApi } from "../services/api/vehicleApi";
import { roomApi } from "../services/api/roomApi";
import { incidentApi } from "../services/api/incidentApi";
import { violationApi } from "../services/api/violationApi";
import { notificationApi } from "../services/api/notificationApi";
import { dashboardApi } from "../services/api/dashboardApi";
import { contractApi } from "../services/api/contractApi";

export const api = {
  auth: authApi,
  user: userApi,
  vehicle: vehicleApi,
  room: roomApi,
  incident: incidentApi,
  violation: violationApi,
  notification: notificationApi,
  dashboard: dashboardApi,
  contract: contractApi,
};
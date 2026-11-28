import { apiClient } from "../services/api/client";

export { apiClient };

import { authApi } from "../services/api/authApi";
import { userApi } from "../services/api/userApi";
import { vehicleApi } from "../services/api/vehicleApi";
import { roomApi } from "../services/api/roomApi";

export const api = {
  auth: authApi,
  user: userApi,
  vehicle: vehicleApi,
  room: roomApi,
};
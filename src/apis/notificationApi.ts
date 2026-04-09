import type { NotificationModel } from '../models/NotificationModel';
import type { BaseResponse } from '../types/base-response';
import axiosClient from './axiosClient';

export const notificationApi = {
  getAllUserNotifications: async (): Promise<
    BaseResponse<NotificationModel[]>
  > => {
    return await axiosClient.get('/notifications/user/all');
  },

  markAsRead: async (notificationId: string): Promise<BaseResponse<null>> => {
    return await axiosClient.put(`/notifications/read/${notificationId}`);
  },

  getNotificationUser: async (): Promise<BaseResponse<NotificationModel[]>> => {
    return await axiosClient.get('/notifications/notification-user');
  },

  sendNotify: async (data: {
    title: string;
    body: string;
    topic: string;
  }): Promise<BaseResponse<null>> => {
    return await axiosClient.post('/notify', data);
  },

  getUnreadSystemNotifications: async (): Promise<
    BaseResponse<NotificationModel[]>
  > => {
    return await axiosClient.get('/notifications/user/unread');
  },
};

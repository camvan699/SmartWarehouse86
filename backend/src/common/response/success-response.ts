import type { Response } from "express";

declare const exports: {
  sendSuccess?: <TData>(
    response: Response,
    data: TData,
    message?: string,
    statusCode?: number,
  ) => Response<SuccessResponse<TData>>;
};

type SuccessResponse<TData> = {
  success: true;
  data: TData;
  message: string;
};

const buildSuccessResponse = <TData>(
  data: TData,
  message: string,
): SuccessResponse<TData> => ({
  success: true,
  data,
  message,
});

const sendSuccess = <TData>(
  response: Response,
  data: TData,
  message = "Thành công",
  statusCode = 200,
): Response<SuccessResponse<TData>> =>
  response.status(statusCode).json(buildSuccessResponse(data, message));

exports.sendSuccess = sendSuccess;

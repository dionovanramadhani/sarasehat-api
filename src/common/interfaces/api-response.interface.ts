export interface ApiResponse<T = unknown> {
  statusCode: number;
  msg: 'OK' | '!OK';
  data: T | null;
  err: string | string[] | null;
}

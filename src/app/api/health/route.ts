import { NextResponse } from "next/server";

export async function GET() {
  //TODO: query a database for connection

  return NextResponse.json({
    status: 200,
    statusText: "OK",
    uptime: process.uptime(),
    timeStamp: new Date().toISOString(),
  });
}

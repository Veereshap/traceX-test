import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import AccessRequest from "@/models/AccessRequest";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, walletAddress } = body;

    if (!name || !email || !walletAddress) {
      return NextResponse.json(
        { error: "Missing fields" },
        { status: 400 }
      );
    }

    await dbConnect();

    const newRequest = await AccessRequest.create({
      name,
      email,
      walletAddress,
      status: "pending",
    });

    return NextResponse.json(
      { success: true, data: newRequest },
      { status: 201 }
    );
  } catch (error) {
    console.error("ACCESS REQUEST ERROR:", error);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
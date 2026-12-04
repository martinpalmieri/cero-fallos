import { handleSignIn } from "@/lib/accounts/signin";
export const POST = (request: Request) => handleSignIn(request, false);

import { accountMethodNotAllowed } from "@/lib/accounts/http";
export const GET = () => accountMethodNotAllowed("POST");
export const PUT = () => accountMethodNotAllowed("POST");
export const PATCH = () => accountMethodNotAllowed("POST");
export const DELETE = () => accountMethodNotAllowed("POST");
export const HEAD = () => accountMethodNotAllowed("POST");
export const OPTIONS = () => accountMethodNotAllowed("POST");

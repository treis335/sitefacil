import { createHash, randomBytes } from "node:crypto";

export const hashTokenProposta = (token: string) => createHash("sha256").update(token).digest("hex");
export const novoTokenProposta = () => randomBytes(32).toString("hex");

/** The Year/Make/Model picker's rows, fetched by pickers outside the home page (which inlines them). */
import type { APIRoute } from "astro";
import { getData, pickerRows } from "../lib/data";

export const GET: APIRoute = async () => new Response(JSON.stringify(pickerRows(await getData())), { headers: { "Content-Type": "application/json" } });

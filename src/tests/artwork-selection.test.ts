import { describe,expect,it } from "vitest";import { isValidMetObject,mapArtwork } from "../shared/met-api";
describe("artwork validation",()=>{it("rejects invalid responses",()=>expect(isValidMetObject({title:"No image"})).toBe(false));it("maps valid public art",()=>{const x={objectID:1,title:"Art",isPublicDomain:true,primaryImage:"x"};expect(mapArtwork(x,"seed").objectID).toBe(1)})});

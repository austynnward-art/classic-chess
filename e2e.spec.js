const {test,expect}=require("@playwright/test");
async function openApp(page){const errors=[];page.on("pageerror",e=>errors.push(e));await page.goto("/");await expect(page.locator("#board .sq")).toHaveCount(64);return errors}
const sq=(page,n)=>page.locator('#board .sq[data-square="'+n+'"]');
test("loads legal chessboard without browser errors",async({page})=>{const errors=await openApp(page);await expect(page.locator("#board .piece.w, #board .piece.b")).toHaveCount(32);await expect(page.locator("#gameStatus")).toHaveText("White to move");await expect(sq(page,"a1").locator(".piece")).toHaveText("♖");expect(errors.map(e=>e.message)).toEqual([])});
test("legal destinations highlight and moves update",async({page})=>{await openApp(page);await sq(page,"e2").click();await expect(sq(page,"e3")).toHaveClass(/legal/);await expect(sq(page,"e4")).toHaveClass(/legal/);await sq(page,"e4").click();await expect(sq(page,"e4").locator(".piece")).toHaveText("♙");await expect(page.locator("#moves")).toContainText("e4");await expect(page.locator("#gameStatus")).toHaveText("Black to move")});
test("undo flip and reset work",async({page})=>{await openApp(page);await sq(page,"g1").click();await sq(page,"f3").click();await page.getByRole("button",{name:"Undo move"}).click();await expect(sq(page,"g1").locator(".piece")).toHaveText("♘");await page.getByRole("button",{name:"Flip board"}).click();await expect(page.locator("#board .sq").first()).toHaveAttribute("data-square","h1");await page.getByRole("button",{name:"New game"}).click();await expect(page.locator("#moves")).toHaveText("No moves yet.")});
test("lessons and Caro-Kann trainer work",async({page})=>{await openApp(page);await page.getByRole("button",{name:"Learn"}).click();await page.locator('[data-lesson="fork"]').click();await expect(page.locator("#lessonTitle")).toHaveText("Knight forks");await page.getByRole("button",{name:"Mark lesson complete"}).click();await expect(page.locator("#lessonCount")).toHaveText("1 / 6");await page.getByRole("button",{name:"Caro-Kann"}).click();await expect(page.locator("#caroBoard .sq")).toHaveCount(64);await page.getByRole("button",{name:"Advance Variation"}).click();await page.getByRole("button",{name:"Next move"}).click();await expect(page.locator("#caroProgress")).toContainText("Ply 1")});
test("PGN export and import work",async({page})=>{await openApp(page);await sq(page,"e2").click();await sq(page,"e4").click();const p=page.waitForEvent("download");await page.getByRole("button",{name:"Export PGN"}).click();expect((await p).suggestedFilename()).toBe("rebel-chess-game.pgn");await page.getByRole("button",{name:"Analysis"}).click();await page.locator("#pgnInput").fill("1. e4 c5 2. Nf3 d6");await page.getByRole("button",{name:"Load PGN"}).click();await page.getByRole("button",{name:"Play"}).click();await expect(page.locator("#moves")).toContainText("e4 c5")});
test("FEN loader rejects invalid and accepts valid positions",async({page})=>{await openApp(page);await page.getByRole("button",{name:"Analysis"}).click();await page.locator("#fenInput").fill("not a fen");await page.getByRole("button",{name:"Load FEN"}).click();await expect(page.locator("#fenStatus")).toContainText("not valid");await page.locator("#fenInput").fill("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");await page.getByRole("button",{name:"Load FEN"}).click();await expect(page.locator("#fenStatus")).toHaveText("Position loaded.")});
test("saved games persist locally",async({page})=>{await openApp(page);await sq(page,"e2").click();await sq(page,"e4").click();await page.getByRole("button",{name:"Save game"}).click();await page.reload();await expect(page.locator("#gameCount")).toHaveText("1")});

test("all Caro-Kann sample lines replay legally to the end",async({page})=>{
 await openApp(page);
 await page.getByRole("button",{name:"Caro-Kann"}).click();
 for(const [name,plies] of [["Exchange Variation",14],["Advance Variation",12],["Classical Variation",14]]){
  await page.getByRole("button",{name}).click();
  for(let i=0;i<plies;i++) await page.getByRole("button",{name:"Next move"}).click();
  await expect(page.locator("#caroProgress")).toHaveText("Ply "+plies+" / "+plies);
 }
});
test("Stockfish starts and replies with a legal move",async({page})=>{
 test.setTimeout(90000);
 await openApp(page);
 await expect(page.locator("#engineStatus")).toContainText("Stockfish 19 Lite ready",{timeout:45000});
 await page.getByRole("button",{name:"Start computer game"}).click();
 await page.locator('#board .sq[data-square="e2"]').click();
 await page.locator('#board .sq[data-square="e4"]').click();
 await expect.poll(()=>page.locator("#moves").innerText(),{timeout:30000}).not.toBe("1. e4");
 await expect(page.locator("#board .sq")).toHaveCount(64);
});

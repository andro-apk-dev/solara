const { expect } = require("chai");
describe("Solara contratct",function(){
    let solara;

    this.beforeEach(async function () {
        const Solara=await ethers.getContractFactory("Solara");
        solara=await Solara.deploy();
        await solara.waitForDeployment();
    });
    it("should have the correct name",async function () {
        expect(await solara.getName()).to.equal("Solara decentralized energy");
    });
    it("should set and get new name",async function () {
        await solara.setName("New Solara Energy");
        expect(await solara.getName()).to.equal("New Solara Energy");
    });
});
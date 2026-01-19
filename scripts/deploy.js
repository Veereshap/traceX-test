async function main() {
  const SecureX = await ethers.getContractFactory("SecurexPrivateV2");
  const contract = await SecureX.deploy();

  await contract.deployed();
  console.log("SecureX deployed to:", contract.address);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
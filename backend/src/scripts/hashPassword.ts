import bcrypt from 'bcryptjs';

async function main(): Promise<void> {
  const password = process.argv[2] || 'Admin@123';
  const saltRounds = 10;
  const hash = await bcrypt.hash(password, saltRounds);

  console.log('\n========================================');
  console.log('Bcrypt Password Hash Generator');
  console.log('========================================');
  console.log(`Plaintext : ${password}`);
  console.log(`Hash      : ${hash}`);
  console.log('\n-- SQL Server UPDATE statement:');
  console.log(
    `UPDATE dbo.Users SET PasswordHash = N'${hash}' WHERE Username = N'admin';`
  );
  console.log('========================================\n');
}

main().catch((err) => {
  console.error('Error generating hash:', err);
  process.exit(1);
});

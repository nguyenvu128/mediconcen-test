import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUser1776514128062 implements MigrationInterface {
  name = 'CreateUser1776514128062';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`user\` (\`id\` int NOT NULL AUTO_INCREMENT, \`id1\` varchar(255) NOT NULL, \`id2\` varchar(255) NOT NULL, \`userId\` char(36) NOT NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_ID1_ID2_UNIQUE\` (\`id1\`, \`id2\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX \`IDX_ID1_ID2_UNIQUE\` ON \`user\``);
    await queryRunner.query(`DROP TABLE \`user\``);
  }
}

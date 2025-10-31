import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialMigration1761840362416 implements MigrationInterface {
    name = 'InitialMigration1761840362416'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "customer" ("customer_id" int NOT NULL IDENTITY(1,1), "first_name" nvarchar(100) NOT NULL, "last_name" nvarchar(100) NOT NULL, "email" nvarchar(255) NOT NULL, "phone_number" nvarchar(15), "address" nvarchar(255), CONSTRAINT "UQ_fdb2f3ad8115da4c7718109a6eb" UNIQUE ("email"), CONSTRAINT "PK_cde3d123fc6077bcd75eb051226" PRIMARY KEY ("customer_id"))`);
        await queryRunner.query(`CREATE TABLE "payment" ("payment_id" int NOT NULL IDENTITY(1,1), "payment_date" date NOT NULL, "amount" decimal(10,2) NOT NULL, "payment_method" nvarchar(50) NOT NULL, "rental_id" int, CONSTRAINT "PK_9fff60ac6ac1844ea4e0cfba67a" PRIMARY KEY ("payment_id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "REL_2ad2f34f9b0d6c1bbb4d81fce5" ON "payment" ("rental_id") WHERE "rental_id" IS NOT NULL`);
        await queryRunner.query(`CREATE TABLE "rental" ("rental_id" int NOT NULL IDENTITY(1,1), "rental_start_date" date NOT NULL, "rental_end_date" date NOT NULL, "total_amount" decimal(10,2) NOT NULL, "car_id" int, "customer_id" int, CONSTRAINT "PK_c9401b91637d3f3b6c821c3a3d4" PRIMARY KEY ("rental_id"))`);
        await queryRunner.query(`CREATE TABLE "insurance" ("insurance_id" int NOT NULL IDENTITY(1,1), "insurance_provider" nvarchar(100) NOT NULL, "policy_number" nvarchar(100) NOT NULL, "start_date" date NOT NULL, "end_date" date NOT NULL, "car_id" int, CONSTRAINT "PK_20cb4ba5ecd511cbf9549aa6952" PRIMARY KEY ("insurance_id"))`);
        await queryRunner.query(`CREATE TABLE "maintenance" ("maintenance_id" int NOT NULL IDENTITY(1,1), "maintenance_date" date NOT NULL, "description" nvarchar(255) NOT NULL, "cost" decimal(10,2) NOT NULL, "car_id" int, CONSTRAINT "PK_7ba32feeb1b035188d3a2294422" PRIMARY KEY ("maintenance_id"))`);
        await queryRunner.query(`CREATE TABLE "car" ("car_id" int NOT NULL IDENTITY(1,1), "car_model" nvarchar(100) NOT NULL, "manufacturer" nvarchar(100) NOT NULL, "year" int NOT NULL, "color" nvarchar(50) NOT NULL, "rental_rate" decimal(10,2) NOT NULL, "availability" bit NOT NULL CONSTRAINT "DF_b1a59a856dec266ec9dbba11d07" DEFAULT 1, CONSTRAINT "PK_1755d5edaf7738f5780f57a445f" PRIMARY KEY ("car_id"))`);
        await queryRunner.query(`CREATE TABLE "reservation" ("reservation_id" int NOT NULL IDENTITY(1,1), "car_id" int, "customer_id" int, "reservation_date" date NOT NULL, "pickup_date" date NOT NULL, "return_date" date NOT NULL, CONSTRAINT "PK_1c8fc6b24242c3d8cd5fde324ea" PRIMARY KEY ("reservation_id"))`);
        await queryRunner.query(`CREATE TABLE "location" ("location_id" int NOT NULL IDENTITY(1,1), "location_name" nvarchar(100) NOT NULL, "address" nvarchar(255) NOT NULL, "contact_number" nvarchar(20) NOT NULL, CONSTRAINT "PK_b6e6c23b493859e5875de66c18d" PRIMARY KEY ("location_id"))`);
        await queryRunner.query(`ALTER TABLE "payment" ADD CONSTRAINT "FK_2ad2f34f9b0d6c1bbb4d81fce54" FOREIGN KEY ("rental_id") REFERENCES "rental"("rental_id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "rental" ADD CONSTRAINT "FK_825ac8ad1401d7aa2ee7910a7fc" FOREIGN KEY ("car_id") REFERENCES "car"("car_id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "rental" ADD CONSTRAINT "FK_0df70fa1ba38f92109b5dd6c22b" FOREIGN KEY ("customer_id") REFERENCES "customer"("customer_id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "insurance" ADD CONSTRAINT "FK_cfe1f93a19affb92190e3f4edca" FOREIGN KEY ("car_id") REFERENCES "car"("car_id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "maintenance" ADD CONSTRAINT "FK_e886f58fcfdfcbd6ed6c9f18dc4" FOREIGN KEY ("car_id") REFERENCES "car"("car_id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "reservation" ADD CONSTRAINT "FK_63aa07ca6640e20bcbc4b0c8bd6" FOREIGN KEY ("car_id") REFERENCES "car"("car_id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "reservation" ADD CONSTRAINT "FK_ffb0414171d826ee21f993f17fe" FOREIGN KEY ("customer_id") REFERENCES "customer"("customer_id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "reservation" DROP CONSTRAINT "FK_ffb0414171d826ee21f993f17fe"`);
        await queryRunner.query(`ALTER TABLE "reservation" DROP CONSTRAINT "FK_63aa07ca6640e20bcbc4b0c8bd6"`);
        await queryRunner.query(`ALTER TABLE "maintenance" DROP CONSTRAINT "FK_e886f58fcfdfcbd6ed6c9f18dc4"`);
        await queryRunner.query(`ALTER TABLE "insurance" DROP CONSTRAINT "FK_cfe1f93a19affb92190e3f4edca"`);
        await queryRunner.query(`ALTER TABLE "rental" DROP CONSTRAINT "FK_0df70fa1ba38f92109b5dd6c22b"`);
        await queryRunner.query(`ALTER TABLE "rental" DROP CONSTRAINT "FK_825ac8ad1401d7aa2ee7910a7fc"`);
        await queryRunner.query(`ALTER TABLE "payment" DROP CONSTRAINT "FK_2ad2f34f9b0d6c1bbb4d81fce54"`);
        await queryRunner.query(`DROP TABLE "location"`);
        await queryRunner.query(`DROP TABLE "reservation"`);
        await queryRunner.query(`DROP TABLE "car"`);
        await queryRunner.query(`DROP TABLE "maintenance"`);
        await queryRunner.query(`DROP TABLE "insurance"`);
        await queryRunner.query(`DROP TABLE "rental"`);
        await queryRunner.query(`DROP INDEX "REL_2ad2f34f9b0d6c1bbb4d81fce5" ON "payment"`);
        await queryRunner.query(`DROP TABLE "payment"`);
        await queryRunner.query(`DROP TABLE "customer"`);
    }

}

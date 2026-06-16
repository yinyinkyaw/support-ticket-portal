<?php

use App\Models\Ticket;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (! Schema::hasTable('comments') || ! Schema::hasColumn('comments', 'ticket_id')) {
            return;
        }

        $ticketIdLength = strlen(Ticket::ID_PREFIX) + Ticket::ID_SUFFIX_LENGTH;
        $columnType = Schema::getColumnType('comments', 'ticket_id');

        if (in_array($columnType, ['string', 'varchar'], true)) {
            return;
        }

        if (DB::getDriverName() === 'pgsql') {
            DB::statement(
                sprintf(
                    'ALTER TABLE comments ALTER COLUMN ticket_id TYPE VARCHAR(%d) USING ticket_id::text',
                    $ticketIdLength
                )
            );

            return;
        }

        Schema::table('comments', function (Blueprint $table) use ($ticketIdLength) {
            $table->string('ticket_id', $ticketIdLength)->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
    }
};

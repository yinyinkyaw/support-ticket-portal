<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->index(['organisation_id', 'created_at']);
            $table->index(['organisation_id', 'status', 'priority', 'created_at']);
            $table->index('created_at');
        });

        Schema::table('comments', function (Blueprint $table) {
            $table->index(['ticket_id', 'visibility', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->dropIndex(['organisation_id', 'created_at']);
            $table->dropIndex(['organisation_id', 'status', 'created_at']);
            $table->dropIndex(['created_at']);
        });

        Schema::table('comments', function (Blueprint $table) {
            $table->dropIndex(['ticket_id', 'visibility', 'created_at']);
        });
    }
};

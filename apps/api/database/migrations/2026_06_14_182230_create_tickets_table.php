<?php

use App\Enums\PriorityEnum;
use App\Enums\StatusEnum;
use App\Models\Organisation;
use App\Models\User;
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
        Schema::create('tickets', function (Blueprint $table) {
            $table->string('id', 8)->primary();
            $table->foreignIdFor(Organisation::class);
            $table->foreignIdFor(User::class, 'assignee_id')->nullable()->constrained('users');
            $table->text('title');
            $table->enum('status', array_column(StatusEnum::cases(), 'value'))->default(StatusEnum::Open);
            $table->enum('priority', array_column(PriorityEnum::cases(), 'value'))->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tickets');
    }
};

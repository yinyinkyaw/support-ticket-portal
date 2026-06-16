<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::define('create-ticket', function (User $user) {
            return $user->isClient();
        });

        Gate::define('view-organisations', function (User $user) {
            return $user->isAgent();
        });

        Gate::define('view-agents', function (User $user) {
            return $user->isAgent();
        });

        Gate::define('update-ticket-controls', function (User $user) {
            return $user->isAgent();
        });

        Gate::define('manage-comment-visibility', function (User $user) {
            return $user->isAgent();
        });
    }
}

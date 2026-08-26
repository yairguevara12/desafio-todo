<?php

namespace App\Providers;

use App\Domain\Repositories\TareaRepositorioInterface;
use App\Domain\Repositories\UsuarioRepositorioInterface;
use App\Domain\Services\TokenServiceInterface;
use App\Infrastructure\Persistence\TareaMariaDbRepositorio;
use App\Infrastructure\Persistence\UsuarioMariaDbRepositorio;
use App\Infrastructure\Security\JwtTokenService;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(UsuarioRepositorioInterface::class, UsuarioMariaDbRepositorio::class);
        $this->app->bind(TareaRepositorioInterface::class, TareaMariaDbRepositorio::class);
        $this->app->bind(TokenServiceInterface::class, JwtTokenService::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
    }
}

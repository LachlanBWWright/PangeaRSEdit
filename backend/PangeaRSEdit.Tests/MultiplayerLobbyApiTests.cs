using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using PangeaRSEdit.Application.Multiplayer;
using PangeaRSEdit.Infrastructure.Persistence;

namespace PangeaRSEdit.Tests;

public sealed class MultiplayerLobbyApiTests : IClassFixture<PangeaApiFactory>
{
    private readonly PangeaApiFactory _factory;

    public MultiplayerLobbyApiTests(PangeaApiFactory factory)
    {
        _factory = factory;
    }

    private static async Task<(Guid LobbyId, string HostParticipantId)> CreateLobbyAsync(
        HttpClient hostClient,
        string gameId = "cromagrally",
        string mode = "multiplayerRace",
        string trackOrLevel = "ice-ramp",
        int maxPlayers = 2)
    {
        var createResponse = await hostClient.PostAsJsonAsync("/api/multiplayer/lobbies", new
        {
            gameId,
            mode,
            trackOrLevel,
            maxPlayers,
            displayName = "Host"
        });

        Assert.Equal(HttpStatusCode.OK, createResponse.StatusCode);
        var hostParticipantId = createResponse.Headers.GetValues("X-Participant-Id").Single();
        using var createDocument = JsonDocument.Parse(await createResponse.Content.ReadAsStringAsync());
        var lobbyId = createDocument.RootElement.GetProperty("id").GetGuid();
        return (lobbyId, hostParticipantId);
    }

    [Fact]
    public async Task CreateLobby_AssignsHostAsPlayerZero()
    {
        var client = _factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/multiplayer/lobbies", new
        {
            gameId = "cromagrally",
            mode = "multiplayerRace",
            trackOrLevel = "ice-ramp",
            maxPlayers = 4,
            displayName = "Host"
        });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var hostParticipantId = response.Headers.GetValues("X-Participant-Id").Single();
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var players = document.RootElement.GetProperty("players").EnumerateArray().ToArray();
        Assert.Single(players);
        Assert.Equal(hostParticipantId, players[0].GetProperty("participantId").GetString());
        Assert.Equal(0, players[0].GetProperty("playerIndex").GetInt32());
        Assert.True(players[0].GetProperty("isHost").GetBoolean());
        Assert.Equal("open", document.RootElement.GetProperty("state").GetString());
    }

    [Fact]
    public async Task CreateLobby_RestrictsNanosaur2ToItsTwoPlayerRuntime()
    {
        var client = _factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/multiplayer/lobbies", new
        {
            gameId = "nanosaur2",
            mode = "multiplayerBattle",
            trackOrLevel = "3",
            maxPlayers = 6,
            displayName = "Host"
        });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Equal(2, document.RootElement.GetProperty("maxPlayers").GetInt32());
    }

    [Fact]
    public async Task PrivateLobby_IsUnlistedAndCanBeJoinedWithItsCode()
    {
        var host = _factory.CreateClient();
        var created = await host.PostAsJsonAsync("/api/multiplayer/lobbies", new
        {
            gameId = "cromagrally",
            mode = "multiplayerRace",
            trackOrLevel = "1",
            maxPlayers = 2,
            displayName = "Host",
            isPublic = false
        });
        Assert.Equal(HttpStatusCode.OK, created.StatusCode);
        using var lobby = JsonDocument.Parse(await created.Content.ReadAsStringAsync());
        var lobbyId = lobby.RootElement.GetProperty("id").GetGuid();
        var joinCode = lobby.RootElement.GetProperty("joinCode").GetString()!;

        var guest = _factory.CreateClient();
        var listed = await guest.GetStringAsync("/api/multiplayer/lobbies");
        Assert.DoesNotContain(lobbyId.ToString(), listed);
        var preview = await guest.GetAsync($"/api/multiplayer/lobbies/by-code/{joinCode.ToLowerInvariant()}/preview");
        Assert.Equal(HttpStatusCode.OK, preview.StatusCode);
        using var resolved = JsonDocument.Parse(await preview.Content.ReadAsStringAsync());
        Assert.Equal(lobbyId, resolved.RootElement.GetProperty("id").GetGuid());
        Assert.True(resolved.RootElement.GetProperty("canJoin").GetBoolean());

        var joined = await guest.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new { displayName = "Guest" });
        Assert.Equal(HttpStatusCode.OK, joined.StatusCode);
    }

    [Fact]
    public async Task JoinLobby_AssignsNextPlayerIndex()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, _) = await CreateLobbyAsync(hostClient);

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-player-1");

        var joinResponse = await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });
        Assert.Equal(HttpStatusCode.OK, joinResponse.StatusCode);

        using var joinedDocument = JsonDocument.Parse(await joinResponse.Content.ReadAsStringAsync());
        var players = joinedDocument.RootElement.GetProperty("players").EnumerateArray().ToArray();
        Assert.Equal(2, players.Length);
        Assert.Equal(0, players[0].GetProperty("playerIndex").GetInt32());
        Assert.Equal(1, players[1].GetProperty("playerIndex").GetInt32());
    }

    [Fact]
    public async Task JoinLobby_AddsNumericSuffixToDuplicateDisplayName()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, _) = await CreateLobbyAsync(hostClient);

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-duplicate-name");
        var joinResponse = await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "host"
        });

        Assert.Equal(HttpStatusCode.OK, joinResponse.StatusCode);
        using var document = JsonDocument.Parse(await joinResponse.Content.ReadAsStringAsync());
        var guest = document.RootElement.GetProperty("players")
            .EnumerateArray()
            .Single(player => player.GetProperty("participantId").GetString() == "guest-duplicate-name");
        Assert.Equal("host (2)", guest.GetProperty("displayName").GetString());
    }

    [Fact]
    public async Task JoinLobby_ReusesVacatedPlayerIndex()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, _) = await CreateLobbyAsync(hostClient, maxPlayers: 3);

        var firstGuestClient = _factory.CreateClient();
        firstGuestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-vacating");
        var firstJoinResponse = await firstGuestClient.PostAsJsonAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/join",
            new { displayName = "First guest" });
        Assert.Equal(HttpStatusCode.OK, firstJoinResponse.StatusCode);

        var leaveResponse = await firstGuestClient.PostAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/leave",
            null);
        Assert.Equal(HttpStatusCode.NoContent, leaveResponse.StatusCode);

        var replacementClient = _factory.CreateClient();
        replacementClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-replacement");
        var replacementResponse = await replacementClient.PostAsJsonAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/join",
            new { displayName = "Replacement" });
        Assert.Equal(HttpStatusCode.OK, replacementResponse.StatusCode);

        using var document = JsonDocument.Parse(await replacementResponse.Content.ReadAsStringAsync());
        var replacement = document.RootElement.GetProperty("players")
            .EnumerateArray()
            .Single(player => player.GetProperty("participantId").GetString() == "guest-replacement");
        Assert.Equal(1, replacement.GetProperty("playerIndex").GetInt32());
    }

    [Fact]
    public async Task LobbyPreview_ReturnsJoinMetadataWithoutJoining()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, _) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        var previewClient = _factory.CreateClient();
        var previewResponse = await previewClient.GetAsync($"/api/multiplayer/lobbies/{lobbyId}/preview");
        Assert.Equal(HttpStatusCode.OK, previewResponse.StatusCode);

        using var previewDocument = JsonDocument.Parse(await previewResponse.Content.ReadAsStringAsync());
        Assert.Equal(lobbyId, previewDocument.RootElement.GetProperty("id").GetGuid());
        Assert.Equal("open", previewDocument.RootElement.GetProperty("state").GetString());
        Assert.Equal(1, previewDocument.RootElement.GetProperty("playerCount").GetInt32());
        Assert.True(previewDocument.RootElement.GetProperty("canJoin").GetBoolean());
    }

    [Fact]
    public async Task JoinLobby_RejectsFullLobby()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-1");
        var joinResponse = await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });
        Assert.Equal(HttpStatusCode.OK, joinResponse.StatusCode);

        var thirdClient = _factory.CreateClient();
        thirdClient.DefaultRequestHeaders.Add("X-Participant-Id", "third-1");
        var overfillResponse = await thirdClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Third"
        });

        Assert.Equal(HttpStatusCode.Conflict, overfillResponse.StatusCode);
    }

    [Fact]
    public async Task JoinLobby_RejectsStartedLobby()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-1");
        var joinResponse = await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });
        Assert.Equal(HttpStatusCode.OK, joinResponse.StatusCode);

        var hostReadyClient = _factory.CreateClient();
        hostReadyClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);
        await hostReadyClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });
        await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });
        var startResponse = await hostReadyClient.PostAsync($"/api/multiplayer/lobbies/{lobbyId}/start", null);
        Assert.Equal(HttpStatusCode.OK, startResponse.StatusCode);

        var lateClient = _factory.CreateClient();
        lateClient.DefaultRequestHeaders.Add("X-Participant-Id", "late-1");
        var lateJoinResponse = await lateClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Late"
        });
        Assert.Equal(HttpStatusCode.BadRequest, lateJoinResponse.StatusCode);
    }

    [Fact]
    public async Task JoinLobby_RejectsExpiredLobby()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, _) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<PangeaRSEditDbContext>();
            var lobby = await db.MultiplayerLobbies.FindAsync(lobbyId);
            Assert.NotNull(lobby);
            lobby!.ExpiresAt = DateTimeOffset.UtcNow.AddMinutes(-1);
            await db.SaveChangesAsync();
        }

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-expired");
        var joinResponse = await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });
        Assert.Equal(HttpStatusCode.BadRequest, joinResponse.StatusCode);
    }

    [Fact]
    public async Task StartLobby_RejectsNonHost()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-player");
        await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });

        var hostReadyClient = _factory.CreateClient();
        hostReadyClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);
        await hostReadyClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });
        await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });

        var nonHostStart = await guestClient.PostAsync($"/api/multiplayer/lobbies/{lobbyId}/start", null);
        Assert.Equal(HttpStatusCode.Forbidden, nonHostStart.StatusCode);
    }

    [Fact]
    public async Task UpdateSelection_AllowsHostToChangeOpenLobbyModeAndMap()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        var hostReadyClient = _factory.CreateClient();
        hostReadyClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);
        await hostReadyClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });

        var updateResponse = await hostReadyClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/selection", new
        {
            mode = "tag",
            trackOrLevel = "10"
        });

        Assert.Equal(HttpStatusCode.OK, updateResponse.StatusCode);
        using var document = JsonDocument.Parse(await updateResponse.Content.ReadAsStringAsync());
        Assert.Equal("tag", document.RootElement.GetProperty("mode").GetString());
        Assert.Equal("10", document.RootElement.GetProperty("trackOrLevel").GetString());
        var players = document.RootElement.GetProperty("players").EnumerateArray().ToArray();
        Assert.All(players, player => Assert.False(player.GetProperty("isReady").GetBoolean()));
    }

    [Fact]
    public async Task UpdateSelection_RejectsNonHost()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, _) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-player");
        await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });

        var updateResponse = await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/selection", new
        {
            mode = "tag",
            trackOrLevel = "10"
        });

        Assert.Equal(HttpStatusCode.Forbidden, updateResponse.StatusCode);
    }

    [Fact]
    public async Task EndMatch_AllowsHostToTerminateStartedMatch()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-player");
        await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });

        var hostReadyClient = _factory.CreateClient();
        hostReadyClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);
        await hostReadyClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });
        await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });
        var startResponse = await hostReadyClient.PostAsync($"/api/multiplayer/lobbies/{lobbyId}/start", null);
        Assert.Equal(HttpStatusCode.OK, startResponse.StatusCode);

        var endResponse = await hostReadyClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/end-match", new
        {
            detail = "test-ended"
        });

        Assert.Equal(HttpStatusCode.OK, endResponse.StatusCode);
        using var document = JsonDocument.Parse(await endResponse.Content.ReadAsStringAsync());
        Assert.Equal("match_ended", document.RootElement.GetProperty("state").GetString());
    }

    [Fact]
    public async Task EndMatch_RejectsNonHost()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-player");
        await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });

        var hostReadyClient = _factory.CreateClient();
        hostReadyClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);
        await hostReadyClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });
        await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });
        var startResponse = await hostReadyClient.PostAsync($"/api/multiplayer/lobbies/{lobbyId}/start", null);
        Assert.Equal(HttpStatusCode.OK, startResponse.StatusCode);

        var endResponse = await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/end-match", new
        {
            detail = "guest-ended"
        });

        Assert.Equal(HttpStatusCode.Forbidden, endResponse.StatusCode);
    }

    [Fact]
    public async Task StartLobby_RejectsMissingReadyParticipants()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-player");
        await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });

        var hostReadyClient = _factory.CreateClient();
        hostReadyClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);
        await hostReadyClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });

        var startResponse = await hostReadyClient.PostAsync($"/api/multiplayer/lobbies/{lobbyId}/start", null);
        Assert.Equal(HttpStatusCode.BadRequest, startResponse.StatusCode);
    }

    [Fact]
    public async Task StartLobby_ForceStartsWithMissingReadyParticipants()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-player");
        await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });

        var hostReadyClient = _factory.CreateClient();
        hostReadyClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);
        await hostReadyClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });

        var startResponse = await hostReadyClient.PostAsJsonAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/start",
            new { force = true }
        );
        Assert.Equal(HttpStatusCode.OK, startResponse.StatusCode);

        using var document = JsonDocument.Parse(await startResponse.Content.ReadAsStringAsync());
        Assert.Equal("started", document.RootElement.GetProperty("state").GetString());
        var players = document.RootElement
            .GetProperty("matchConfig")
            .GetProperty("players")
            .EnumerateArray()
            .ToArray();
        Assert.Equal(2, players.Length);
    }

    [Fact]
    public async Task StartLobby_RejectsNonHostForceStart()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, _) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-player");
        await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });

        var nonHostForceStart = await guestClient.PostAsJsonAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/start",
            new { force = true }
        );
        Assert.Equal(HttpStatusCode.Forbidden, nonHostForceStart.StatusCode);
    }

    [Fact]
    public async Task StartLobby_ReturnsStableMatchConfigOnRepeatedReads()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, gameId: "nanosaur2", mode: "battle", trackOrLevel: "battle1");

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-player-1");
        var joinResponse = await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });
        Assert.Equal(HttpStatusCode.OK, joinResponse.StatusCode);

        var hostReadyClient = _factory.CreateClient();
        hostReadyClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);
        await hostReadyClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });
        await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });

        var startResponse = await hostReadyClient.PostAsync($"/api/multiplayer/lobbies/{lobbyId}/start", null);
        Assert.Equal(HttpStatusCode.OK, startResponse.StatusCode);
        using var startDocument = JsonDocument.Parse(await startResponse.Content.ReadAsStringAsync());
        var firstMatchConfig = startDocument.RootElement.GetProperty("matchConfig");
        var firstMatchId = firstMatchConfig.GetProperty("matchId").GetGuid();
        var firstSeed = firstMatchConfig.GetProperty("seed").GetInt32();

        var readResponse = await hostReadyClient.GetAsync($"/api/multiplayer/lobbies/{lobbyId}");
        Assert.Equal(HttpStatusCode.OK, readResponse.StatusCode);
        using var readDocument = JsonDocument.Parse(await readResponse.Content.ReadAsStringAsync());
        var secondMatchConfig = readDocument.RootElement.GetProperty("matchConfig");
        var secondMatchId = secondMatchConfig.GetProperty("matchId").GetGuid();
        var secondSeed = secondMatchConfig.GetProperty("seed").GetInt32();

        Assert.Equal(firstMatchId, secondMatchId);
        Assert.Equal(firstSeed, secondSeed);
        Assert.True(firstSeed > 0);

        var players = secondMatchConfig.GetProperty("players").EnumerateArray().ToArray();
        Assert.Equal(2, players.Length);
        Assert.Equal(0, players[0].GetProperty("playerIndex").GetInt32());
        Assert.Equal(1, players[1].GetProperty("playerIndex").GetInt32());
    }

    [Fact]
    public async Task StartLobby_RejectsExpiredLobby()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<PangeaRSEditDbContext>();
            var lobby = await db.MultiplayerLobbies.FindAsync(lobbyId);
            Assert.NotNull(lobby);
            lobby!.ExpiresAt = DateTimeOffset.UtcNow.AddMinutes(-1);
            await db.SaveChangesAsync();
        }

        var hostReadyClient = _factory.CreateClient();
        hostReadyClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);
        var startResponse = await hostReadyClient.PostAsync($"/api/multiplayer/lobbies/{lobbyId}/start", null);
        Assert.Equal(HttpStatusCode.BadRequest, startResponse.StatusCode);
    }

    [Fact]
    public async Task Heartbeat_UpdatesParticipantLastSeen()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<PangeaRSEditDbContext>();
            var player = await db.MultiplayerLobbyPlayers
                .SingleAsync(x => x.LobbyId == lobbyId && x.ParticipantId == hostParticipantId);
            player.LastSeenAt = DateTimeOffset.UtcNow.AddHours(-2);
            await db.SaveChangesAsync();
        }

        var heartbeatClient = _factory.CreateClient();
        heartbeatClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);
        var heartbeatResponse = await heartbeatClient.PostAsync($"/api/multiplayer/lobbies/{lobbyId}/heartbeat", null);
        Assert.Equal(HttpStatusCode.OK, heartbeatResponse.StatusCode);

        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<PangeaRSEditDbContext>();
            var player = await db.MultiplayerLobbyPlayers
                .SingleAsync(x => x.LobbyId == lobbyId && x.ParticipantId == hostParticipantId);
            Assert.True(player.LastSeenAt > DateTimeOffset.UtcNow.AddMinutes(-1));
        }
    }

    [Fact]
    public async Task DesyncReport_PersistsTelemetryWithoutEndingLobby()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);
        var reportClient = _factory.CreateClient();
        reportClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);

        var desyncResponse = await reportClient.PostAsJsonAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/report/desync",
            new { detail = "hash mismatch frame 120" });
        Assert.Equal(HttpStatusCode.OK, desyncResponse.StatusCode);

        using var responseDocument = JsonDocument.Parse(await desyncResponse.Content.ReadAsStringAsync());
        Assert.Equal("open", responseDocument.RootElement.GetProperty("state").GetString());

        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<PangeaRSEditDbContext>();
            var lobby = await db.MultiplayerLobbies.FindAsync(lobbyId);
            Assert.NotNull(lobby);
            Assert.Equal("desync-reported", lobby!.LastReportType);
            Assert.Equal("hash mismatch frame 120", lobby.LastReportDetail);
            Assert.Equal(hostParticipantId, lobby.LastReportByParticipantId);
            Assert.Equal("open", lobby.State);
            Assert.Null(lobby.MatchEndedAt);
        }
    }

    [Fact]
    public async Task ReportMatchResult_HostStoresAuthoritativeResult()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-result");
        var joinResponse = await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });
        Assert.Equal(HttpStatusCode.OK, joinResponse.StatusCode);

        var hostReadyClient = _factory.CreateClient();
        hostReadyClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);
        await hostReadyClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });
        await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });

        var startResponse = await hostReadyClient.PostAsync($"/api/multiplayer/lobbies/{lobbyId}/start", null);
        Assert.Equal(HttpStatusCode.OK, startResponse.StatusCode);
        using var startDocument = JsonDocument.Parse(await startResponse.Content.ReadAsStringAsync());
        var matchConfig = startDocument.RootElement.GetProperty("matchConfig");
        var matchId = matchConfig.GetProperty("matchId").GetGuid();
        var seed = matchConfig.GetProperty("seed").GetInt32();

        var invalidSeedResponse = await hostReadyClient.PostAsJsonAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/report/match-result",
            new
            {
                lobbyId,
                matchId,
                gameId = "cromagrally",
                mode = "multiplayerRace",
                trackOrLevel = "ice-ramp",
                seed = seed + 1,
                endedAt = DateTimeOffset.UtcNow,
                endReason = "track-completed",
                winnerPlayerIndex = 0,
                winningTeam = "none",
                placements = new[] { 0, 1 },
                players = new object[]
                {
                    new { participantId = hostParticipantId, playerIndex = 0, displayName = "Host", team = "0", placement = 0, finished = true, eliminated = false, score = 1, timeMs = 120000, lapsCompleted = 3, checkpoint = 0 },
                    new { participantId = "guest-result", playerIndex = 1, displayName = "Guest", team = "1", placement = 1, finished = true, eliminated = false, score = 0, timeMs = 122000, lapsCompleted = 3, checkpoint = 0 },
                }
            });
        Assert.Equal(HttpStatusCode.BadRequest, invalidSeedResponse.StatusCode);

        var resultResponse = await hostReadyClient.PostAsJsonAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/report/match-result",
            new
            {
                lobbyId,
                matchId,
                gameId = "cromagrally",
                mode = "multiplayerRace",
                trackOrLevel = "ice-ramp",
                seed,
                endedAt = DateTimeOffset.UtcNow,
                endReason = "track-completed",
                winnerPlayerIndex = 0,
                winningTeam = "none",
                placements = new[] { 0, 1 },
                players = new object[]
                {
                    new
                    {
                        participantId = hostParticipantId,
                        playerIndex = 0,
                        displayName = "Host",
                        team = "0",
                        placement = 0,
                        finished = true,
                        eliminated = false,
                        score = 1,
                        timeMs = 120000,
                        lapsCompleted = 3,
                        checkpoint = 0
                    },
                    new
                    {
                        participantId = "guest-result",
                        playerIndex = 1,
                        displayName = "Guest",
                        team = "1",
                        placement = 1,
                        finished = true,
                        eliminated = false,
                        score = 0,
                        timeMs = 122000,
                        lapsCompleted = 3,
                        checkpoint = 0
                    },
                }
            });
        Assert.Equal(HttpStatusCode.OK, resultResponse.StatusCode);
        using var resultDocument = JsonDocument.Parse(await resultResponse.Content.ReadAsStringAsync());
        Assert.Equal("match_ended", resultDocument.RootElement.GetProperty("state").GetString());
        Assert.True(resultDocument.RootElement.TryGetProperty("matchResult", out var matchResultNode));
        Assert.Equal(matchId, matchResultNode.GetProperty("matchId").GetGuid());
    }

    [Fact]
    public async Task Rematch_FromMatchEnded_IssuesFreshMatchIdentity()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-rematch");
        var joinResponse = await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });
        Assert.Equal(HttpStatusCode.OK, joinResponse.StatusCode);

        var hostReadyClient = _factory.CreateClient();
        hostReadyClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);
        await hostReadyClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });
        await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new { isReady = true });

        var startResponse = await hostReadyClient.PostAsync($"/api/multiplayer/lobbies/{lobbyId}/start", null);
        Assert.Equal(HttpStatusCode.OK, startResponse.StatusCode);
        using var firstStartDocument = JsonDocument.Parse(await startResponse.Content.ReadAsStringAsync());
        var firstMatchId = firstStartDocument.RootElement.GetProperty("matchConfig").GetProperty("matchId").GetGuid();
        var firstSeed = firstStartDocument.RootElement.GetProperty("matchConfig").GetProperty("seed").GetInt32();

        var guestEndResponse = await guestClient.PostAsJsonAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/report/match-ended",
            new { detail = "guest attempted to end match" });
        Assert.Equal(HttpStatusCode.OK, guestEndResponse.StatusCode);
        using (var guestEndDocument = JsonDocument.Parse(await guestEndResponse.Content.ReadAsStringAsync()))
        {
            Assert.Equal("started", guestEndDocument.RootElement.GetProperty("state").GetString());
        }

        var markEndedResponse = await hostReadyClient.PostAsJsonAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/report/match-ended",
            new { detail = "race finished" });
        Assert.Equal(HttpStatusCode.OK, markEndedResponse.StatusCode);

        var rematchResponse = await hostReadyClient.PostAsJsonAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/rematch",
            new
            {
                gameId = "cromagrally",
                mode = "multiplayerRace",
                trackOrLevel = "ice-ramp",
                force = true,
            });
        Assert.Equal(HttpStatusCode.OK, rematchResponse.StatusCode);
        using var rematchDocument = JsonDocument.Parse(await rematchResponse.Content.ReadAsStringAsync());
        Assert.Equal("started", rematchDocument.RootElement.GetProperty("state").GetString());
        var secondMatchId = rematchDocument.RootElement.GetProperty("matchConfig").GetProperty("matchId").GetGuid();
        var secondSeed = rematchDocument.RootElement.GetProperty("matchConfig").GetProperty("seed").GetInt32();

        Assert.NotEqual(firstMatchId, secondMatchId);
        Assert.NotEqual(firstSeed, secondSeed);
    }

    [Fact]
    public async Task IceServersEndpoint_ReturnsConfiguredOrDefaultStun()
    {
        var client = _factory.CreateClient();
        var (lobbyId, _) = await CreateLobbyAsync(client);
        var token = client.DefaultRequestHeaders.Contains("X-Participant-Token")
            ? client.DefaultRequestHeaders.GetValues("X-Participant-Token").Single()
            : null;
        if (token is null)
        {
            var createResponse = await client.PostAsJsonAsync("/api/multiplayer/lobbies", new
            {
                gameId = "cromagrally",
                mode = "multiplayerRace",
                trackOrLevel = "ice-ramp",
                maxPlayers = 2,
                displayName = "ICE host"
            });
            token = createResponse.Headers.GetValues("X-Participant-Token").Single();
            using var created = JsonDocument.Parse(await createResponse.Content.ReadAsStringAsync());
            lobbyId = created.RootElement.GetProperty("id").GetGuid();
        }
        client.DefaultRequestHeaders.Add("X-Participant-Token", token);
        var response = await client.GetAsync($"/api/multiplayer/ice-servers?lobbyId={lobbyId}");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        var servers = document.RootElement.GetProperty("iceServers").EnumerateArray().ToArray();
        Assert.NotEmpty(servers);
        var urls = servers[0].GetProperty("urls").EnumerateArray().Select(x => x.GetString()).ToArray();
        Assert.Contains("stun:stun.l.google.com:19302", urls);
    }

    [Fact]
    public async Task IceServersEndpoint_RejectsUnsignedCallers()
    {
        var client = _factory.CreateClient();
        var response = await client.GetAsync(
            $"/api/multiplayer/ice-servers?lobbyId={Guid.CreateVersion7()}");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task CleanupService_ExpiresStaleLobbyAndRemovesStalePlayers()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-cleanup");
        var joinResponse = await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });
        Assert.Equal(HttpStatusCode.OK, joinResponse.StatusCode);

        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<PangeaRSEditDbContext>();
            var lobby = await db.MultiplayerLobbies.SingleAsync(x => x.Id == lobbyId);
            lobby.ExpiresAt = DateTimeOffset.UtcNow.AddMinutes(-1);
            var players = await db.MultiplayerLobbyPlayers.Where(x => x.LobbyId == lobbyId).ToListAsync();
            foreach (var player in players)
            {
                player.LastSeenAt = DateTimeOffset.UtcNow.AddMinutes(-10);
            }
            await db.SaveChangesAsync();
        }

        using (var scope = _factory.Services.CreateScope())
        {
            var service = scope.ServiceProvider.GetRequiredService<IMultiplayerLobbyService>();
            await service.CleanupExpiredAndStaleAsync(CancellationToken.None);
        }

        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<PangeaRSEditDbContext>();
            var lobby = await db.MultiplayerLobbies.SingleAsync(x => x.Id == lobbyId);
            Assert.Equal("expired", lobby.State);
            var players = await db.MultiplayerLobbyPlayers.Where(x => x.LobbyId == lobbyId).ToListAsync();
            Assert.Empty(players);
        }
    }

    [Fact]
    public async Task CleanupService_EndsStartedMatchInsteadOfMigratingStaleHost()
    {
        var hostClient = _factory.CreateClient();
        var (lobbyId, hostParticipantId) = await CreateLobbyAsync(hostClient, maxPlayers: 2);
        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-host-timeout");
        await guestClient.PostAsJsonAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/join",
            new { displayName = "Guest" });

        var hostReadyClient = _factory.CreateClient();
        hostReadyClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);
        await hostReadyClient.PostAsJsonAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/ready",
            new { isReady = true });
        await guestClient.PostAsJsonAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/ready",
            new { isReady = true });
        var startResponse = await hostReadyClient.PostAsync(
            $"/api/multiplayer/lobbies/{lobbyId}/start",
            null);
        Assert.Equal(HttpStatusCode.OK, startResponse.StatusCode);

        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<PangeaRSEditDbContext>();
            var players = await db.MultiplayerLobbyPlayers
                .Where(player => player.LobbyId == lobbyId)
                .ToListAsync();
            var host = players.Single(player => player.ParticipantId == hostParticipantId);
            var guest = players.Single(player => player.ParticipantId == "guest-host-timeout");
            host.LastSeenAt = DateTimeOffset.UtcNow.AddMinutes(-10);
            guest.LastSeenAt = DateTimeOffset.UtcNow;
            await db.SaveChangesAsync();
        }

        using (var scope = _factory.Services.CreateScope())
        {
            var service = scope.ServiceProvider.GetRequiredService<IMultiplayerLobbyService>();
            await service.CleanupExpiredAndStaleAsync(CancellationToken.None);
        }

        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<PangeaRSEditDbContext>();
            var lobby = await db.MultiplayerLobbies.SingleAsync(candidate => candidate.Id == lobbyId);
            Assert.Equal("ended", lobby.State);
            Assert.Equal(hostParticipantId, lobby.HostParticipantId);
            Assert.Equal("host-timeout", lobby.LastReportType);
            Assert.NotNull(lobby.MatchEndedAt);
        }
    }

    [Fact]
    public async Task JoinReadyAndStartLobby_FollowsExpectedStateTransition()
    {
        var hostClient = _factory.CreateClient();

        var createResponse = await hostClient.PostAsJsonAsync("/api/multiplayer/lobbies", new
        {
            gameId = "nanosaur2",
            mode = "battle",
            trackOrLevel = "battle1",
            maxPlayers = 2,
            displayName = "Host"
        });

        Assert.Equal(HttpStatusCode.OK, createResponse.StatusCode);
        var hostParticipantId = createResponse.Headers.GetValues("X-Participant-Id").Single();
        var createJson = await createResponse.Content.ReadAsStringAsync();
        using var createDocument = JsonDocument.Parse(createJson);
        var lobbyId = createDocument.RootElement.GetProperty("id").GetGuid();

        var guestClient = _factory.CreateClient();
        guestClient.DefaultRequestHeaders.Add("X-Participant-Id", "guest-player-1");

        var joinResponse = await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/join", new
        {
            displayName = "Guest"
        });

        Assert.Equal(HttpStatusCode.OK, joinResponse.StatusCode);

        var hostReadyClient = _factory.CreateClient();
        hostReadyClient.DefaultRequestHeaders.Add("X-Participant-Id", hostParticipantId);

        var hostReadyResponse = await hostReadyClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new
        {
            isReady = true
        });

        Assert.Equal(HttpStatusCode.OK, hostReadyResponse.StatusCode);

        var guestReadyResponse = await guestClient.PostAsJsonAsync($"/api/multiplayer/lobbies/{lobbyId}/ready", new
        {
            isReady = true
        });

        Assert.Equal(HttpStatusCode.OK, guestReadyResponse.StatusCode);

        var startResponse = await hostReadyClient.PostAsync($"/api/multiplayer/lobbies/{lobbyId}/start", null);
        Assert.Equal(HttpStatusCode.OK, startResponse.StatusCode);

        var startJson = await startResponse.Content.ReadAsStringAsync();
        using var startDocument = JsonDocument.Parse(startJson);
        Assert.Equal("started", startDocument.RootElement.GetProperty("state").GetString());

        var matchConfig = startDocument.RootElement.GetProperty("matchConfig");
        Assert.Equal("nanosaur2", matchConfig.GetProperty("gameId").GetString());
        Assert.Equal("battle", matchConfig.GetProperty("mode").GetString());
        Assert.Equal("battle1", matchConfig.GetProperty("trackOrLevel").GetString());
        Assert.True(matchConfig.GetProperty("seed").GetInt32() > 0);

        var players = matchConfig.GetProperty("players").EnumerateArray().ToArray();
        Assert.Equal(2, players.Length);
        Assert.Equal(0, players[0].GetProperty("playerIndex").GetInt32());
        Assert.Equal(1, players[1].GetProperty("playerIndex").GetInt32());
    }
}

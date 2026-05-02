package com.banking.service;

import com.banking.dto.ClientDTO;
import com.banking.entity.Client;
import com.banking.entity.User;
import com.banking.enums.StatutClient;
import com.banking.repository.ClientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ClientService {

    private final ClientRepository clientRepository;
    private final JournalAuditService auditService;
    private final com.banking.repository.CompteRepository compteRepository;
    private final com.banking.repository.TransactionRepository transactionRepository;

    @Transactional(readOnly = true)
    public List<Client> getAll() {
        return clientRepository.findAllWithRelations();
    }

    @Transactional(readOnly = true)
    public Client getById(Long id) {
        return clientRepository.findByIdWithRelations(id)
                .orElseThrow(() -> new RuntimeException("Client non trouvé avec l'ID : " + id));
    }

    @Transactional(readOnly = true)
    public List<Client> search(String query) {
        return clientRepository.search(query);
    }

    @Transactional
    public Client create(ClientDTO dto, User currentUser) {
        if (clientRepository.existsByCin(dto.getCin())) {
            throw new RuntimeException("Un client avec ce CIN existe déjà : " + dto.getCin());
        }

        Client client = Client.builder()
                .nom(dto.getNom())
                .prenom(dto.getPrenom())
                .cin(dto.getCin())
                .telephone(dto.getTelephone())
                .email(dto.getEmail())
                .adresse(dto.getAdresse())
                .statut(StatutClient.ACTIF)
                .creePar(currentUser)
                .build();

        Client saved = clientRepository.save(client);
        auditService.log("CRÉATION_CLIENT",
                "Client créé : " + saved.getNom() + " " + saved.getPrenom() + " (CIN: " + saved.getCin() + ")",
                currentUser);
        return saved;
    }

    @Transactional
    public Client update(Long id, ClientDTO dto, User currentUser) {
        Client client = getById(id);
        client.setNom(dto.getNom());
        client.setPrenom(dto.getPrenom());
        client.setTelephone(dto.getTelephone());
        client.setEmail(dto.getEmail());
        client.setAdresse(dto.getAdresse());

        Client saved = clientRepository.save(client);
        auditService.log("MODIFICATION_CLIENT",
                "Client modifié : " + saved.getNom() + " " + saved.getPrenom(),
                currentUser);
        return saved;
    }

    @Transactional
    public Client changeStatut(Long id, StatutClient statut, User currentUser) {
        Client client = getById(id);
        StatutClient ancien = client.getStatut();
        client.setStatut(statut);

        Client saved = clientRepository.save(client);
        auditService.log("CHANGEMENT_STATUT_CLIENT",
                "Client " + saved.getNom() + " : " + ancien + " → " + statut,
                currentUser);
        return saved;
    }

    @Transactional
    public void supprimer(Long id, User currentUser) {
        Client client = getById(id);
        if (client.getComptes() != null) {
            for (com.banking.entity.Compte compte : client.getComptes()) {
                List<com.banking.entity.Transaction> transactions = transactionRepository.findByCompte(compte.getNumCompte());
                transactionRepository.deleteAll(transactions);
            }
            compteRepository.deleteAll(client.getComptes());
        }
        clientRepository.delete(client);
        auditService.log("SUPPRESSION_CLIENT", "Client " + client.getNom() + " " + client.getPrenom() + " supprimé", currentUser);
    }
}
